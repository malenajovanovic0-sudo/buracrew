import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase, supabaseAdmin } from "@/integrations/supabase/client";
import {
  getSkipperInfoById,
  getDocuments,
} from "@/integrations/supabase/util/skipper";
import { User } from "@/types/index";
import { UserFile, FileKey } from "@/utils/fileUtils";
// import { sendWelcomeEmail } from "@/integrations/email/config";
import { MessageProps } from "@/components/dashboard/messages/types";
import { getCharterInfoById } from "@/integrations/supabase/util/charter";
import { signUpCharter, signUpSkipper, updateCharterInfo, updateSkipperInfo, uploadDocuments } from "@/integrations/supabase/util";
import { urlCache } from "@/utils/urlCache";

export interface BasicUser {
  id: string;
  name: string;
  role: string;
}

type MessageInsert = {
  from_user_id: string;
  to_user_id: string;
  message: string;
  sent_at?: string;
  broadcast?: boolean;
  read?: Record<string, boolean>;
};


// Define user types
export type UserRole =
  | "skipper"
  | "charter"
  | "admin"
  | "hostess"
  | "chef"
  | "deckhand";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    phone: string,
    referralCode?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (userData: Partial<User>) => Promise<void>;
  updateUserDataSilently: (userData: Partial<User>) => void;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (password: string) => Promise<void>;
  isAuthenticated: boolean;
  refreshUserData: () => void;
  fetchAllSkippers: () => Promise<BasicUser[]>;
  sendMessage: (toUserId: string, body: string, broadcast?: boolean) => Promise<void>;
  fetchAndTransformMessages: () => Promise<Map<string, MessageProps[]>>;
  markConversationRead: (otherUserId: string, messages: MessageProps[]) => Promise<void>;
  fetchMessagesGrouped: () => Promise<Map<string, MessageProps[]>>;
  fetchMessagesFlat: () => Promise<MessageProps[]>;

}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type FileUpload = {
  file: File;
  type:
  | "proof_of_id"
  | "license"
  | "logbook"
  | "testimonial"
  | "profile_photo"
  | "insurance";
};

/**
 * Generates a unique skipper ID in format SKP-XXXXX
 */
const generateSkipperIdNumber = (): string => {
  // Format: SKP-{random 6 chars}-{year}
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
  const year = new Date().getFullYear();
  return `SKP-${randomPart}-${year}`;
};

/**
 * Maps database user data and skipper info to User type
 */
const mapUserData = (
  userData: any,
  authEmail: string,
  otherInfo: any,
  documents: any
): User => {
  return {
    ...userData,
    email: authEmail,
    ...otherInfo,
    documents,

  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingProfile, setIsFetchingProfile] = useState(false);
  const [currentFetchingUserId, setCurrentFetchingUserId] = useState<string | null>(null);

  function normalizeReadFlags(rows: any[], me: string) {
    (rows ?? []).forEach((row) => {
      if (row.from_user_id !== me) {
        if (!row.read) row.read = {};
        if (row.read[me] === undefined) row.read[me] = false;
      }
    });
  }

  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        fetchUserProfile(session.user.id).catch((error) => {
          console.error("Failed to fetch user profile on session restore:", error);
          setIsFetchingProfile(false);
          setCurrentFetchingUserId(null);
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    }).catch((error) => {
      console.error("Failed to get session:", error);
      setIsLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        fetchUserProfile(session.user.id).catch((error) => {
          console.error("Failed to fetch user profile on auth change:", error);
          setIsFetchingProfile(false);
          setCurrentFetchingUserId(null);
          setIsLoading(false);
        });
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  /**
   * Fetches and constructs user profile data from multiple sources
   */
  const fetchUserProfile = async (userId: string): Promise<void> => {
    // Prevent duplicate calls if already fetching profile for the same user
    if (isFetchingProfile && currentFetchingUserId === userId) {
      console.log(`fetchUserProfile: Already fetching profile for user ${userId}, skipping duplicate call`);
      return;
    }

    try {
      setIsFetchingProfile(true);
      setCurrentFetchingUserId(userId);
      setIsLoading(true);

      // Fetch data from multiple sources in parallel for better performance
      const [
        { data: userData, error: userError },
        { data: authUser, error: authError },
        documents,
      ] = await Promise.all([
        supabase.from("users").select("*").eq("id", userId).single(),
        await supabase.auth.getUser(),
        getDocuments(userId),
      ]);

      const otherInfo =
        userData?.role === "skipper" ? await getSkipperInfoById(userId) : await getCharterInfoById(userId);
      console.log("otherInfo", otherInfo)

      // Handle critical errors that should cause logout
      if (userError) {
        // If user doesn't exist in database but has valid session, this is a data inconsistency
        if (userError.code === 'PGRST116') {
          console.error("User exists in auth but not in users table - logging out");
          logout();
          return;
        }
        throw new Error(`Failed to fetch user data: ${userError.message}`);
      }

      if (authError) {
        // Auth errors usually mean invalid/expired session
        console.error("Auth error - logging out");
        logout();
        return;
      }

      // Map the data using our utility function
      const typedUserData = mapUserData(
        userData,
        authUser?.user?.email || "",
        otherInfo,
        documents
      );
      console.log(documents)

      // Update state and localStorage
      setUser(typedUserData);
    } catch (error) {
      console.error("Error in fetchUserProfile:", error);
      // Only logout for critical errors
      if (error.message?.includes('Failed to fetch user data') || error.message?.includes('Failed to fetch auth data')) {
        logout();
      } else {
        // For other errors continue
        console.warn("Non-critical error in fetchUserProfile, continuing without logout:", error);
      }
    } finally {
      setIsFetchingProfile(false);
      setCurrentFetchingUserId(null);
      setIsLoading(false);
    }
  };

  /**
   * Authenticates user with email and password
   */
  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      if (!data.user) throw new Error("No user data returned");

      await fetchUserProfile(data.user.id);
      toast.success("Logged in successfully!");
    } catch (error) {
      // check if its cause they havent verified yet
      if (error.message === "Email not confirmed") {
        toast.error("Please confirm your email address.");
        // redirect to confirm email page
        throw error;
      }

      console.error("Login error:", error);
      toast.error("Login failed: Invalid email or password");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Registers a new user with email, password, and role
   */
  const register = async (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    phone: string,
    referralCode?: string
  ): Promise<void> => {
    setIsLoading(true);
    try {
      let BURA_ID = "";
      if (role === "skipper") {
        BURA_ID = await signUpSkipper(email, password, name, role, phone, referralCode);
      } else if (role === "charter") {
        console.log("signing up charter");
        BURA_ID = await signUpCharter(email, password, name, role, referralCode);
        console.log("BURA_ID", BURA_ID);
      }
      toast.success(`Registration successful! Your Bura-ID is: ${BURA_ID}`);
    } catch (error) {
      console.error("Registration error:", error);
      // this toast error doesn't work properly
      if (error.message === "Email already in use") {
        toast.error("Email already in use");
        return;
      }
      if (error.message === "Invalid referral code") {
        toast.error("Invalid referral code");
        return;
      }
      console.log("Registration Failed: " + error);
      toast.error("Email already in use or invalid referral code.");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Logs out the current user and clears local state
   */
  const logout = async (): Promise<void> => {
    try {
      const { error } = await supabase.auth.signOut();

      // Clear local state regardless of auth errors (user might be offline)
      setUser(null);
      localStorage.removeItem("crewfinder_user");

      if (error && !error.message.includes("Auth session missing")) {
        console.error("Logout error:", error);
        toast.error("Failed to log out completely, but local session cleared");
      } else {
        toast.info("Logged out successfully");
      }
    } catch (error) {
      console.error("Logout error:", error);
      // Always clear local state even if logout fails
      setUser(null);
      localStorage.removeItem("crewfinder_user");
      toast.info("Local session cleared");
    }
  };

  /**
   * Sends a password reset email to the user
   */
  const forgotPassword = async (email: string): Promise<void> => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      toast.success(
        "Password reset email sent! Check your inbox and click the reset link."
      );
    } catch (error) {
      console.error("Forgot password error:", error);
      toast.error("Failed to send reset email. Please try again.");
      throw error;
    }
  };

  /**
   * Updates the user's password (used after email verification)
   */
  const resetPassword = async (password: string): Promise<void> => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) throw error;

      toast.success("Password updated successfully!");
    } catch (error) {
      console.error("Reset password error:", error);
      toast.error("Failed to reset password. Please try again.");
      throw error;
    }
  };

  /**
 * Get all users with role 'skipper' (id, name, role)
 */
  const fetchAllSkippers = async (): Promise<BasicUser[]> => {
    const { data, error } = await supabase
      .from("users")
      .select("id,name,role")
      .eq("role", "skipper")
      .order("name", { ascending: true });

    if (error) {
      console.error("fetchAllSkippers error:", error);
      toast.error("Failed to load skippers");
      throw error;
    }

    return (data ?? []) as BasicUser[];
  };

  const sendMessage = async (
    toUserId: string,
    body: string,
    broadcast: boolean = false
  ): Promise<void> => {
    if (!user?.id) throw new Error("Not authenticated");
    const text = body.trim();
    if (!text) return;

    if (broadcast === true) {
      if (user.role !== "admin") {
        toast.error("Only admins can send broadcast messages");
        throw new Error("Only admins can send broadcast messages");
      }

      const recipients = await fetchAllSkippers();
      const rows: MessageInsert[] = recipients
        .filter(r => r.id !== user.id)
        .map(r => ({
          from_user_id: user.id,
          to_user_id: r.id,
          message: text,
          broadcast: true,
        }));

      if (rows.length === 0) {
        toast.error("No recipients found for broadcast");
        return;
      }

      const { error } = await supabase.from("messages").insert(rows);
      if (error) {
        console.error("sendMessage (broadcast) error:", error);
        toast.error("Failed to send broadcast");
        throw error;
      }

      toast.success(`Broadcast sent to ${rows.length} skippers`);
      return;
    }

    const payload: MessageInsert = {
      from_user_id: user.id,
      to_user_id: toUserId,
      message: text,
      broadcast: false,
    };

    const { error } = await supabase.from("messages").insert(payload);
    if (error) {
      console.error("sendMessage error:", error);
      toast.error("Failed to send message");
      throw error;
    }
    console.log("Message sent with payload", payload);

    const { data, error: emailError } = await supabase.functions.invoke(
      "message-email",
      {
        body: { to_id: toUserId, from_id: user.id, message: text },
      }
    );

    if (emailError) {
      console.error("Error sending email:", emailError);
      toast.error("Failed to send email");
      throw emailError;
    }

    toast.success("Message sent");
  };


  const updateProfile = async (userData: Partial<User>) => {
    setIsLoading(true);
    try {
      if (!user?.id) throw new Error("No user ID found");
      // split userData into the three sections
      const authData = { email: userData.email }
      const userTableData = { email_notifications: userData.email_notifications }

      // auth data
      const { error: authError } = await supabase.auth.updateUser(authData);
      if (authError) {
        console.error("Email update error:", authError);
        if ((authError as any)?.message?.includes("email address has already been registered")) {
          toast.error("Email already in use");
          throw authError
        } else {
          toast.error("Failed to update email");
          throw authError
        }
      }

      console.log(userData.email, user.email)
      if (userData.email !== user.email && userData.email !== undefined) {
        toast.success("Check both your old and new email and confirm from both, otherwise the email won't change.");
      }
      // Not sure if we will be sending messages to new phone numbers, so let me know if I should change the toast message
      // if (userData.phone_number !== user.phone_number && userData.phone_number !== undefined) {
      //   toast.success("Phone number updated. Check your phone for confirmation");
      // }
      delete userData.email;

      // update user info
      const { error: userError1 } = await supabase.from("users").update(userTableData).eq("id", user.id);
      if (userError1) throw userError1;

      delete userData.email_notifications;

      // update documents
      if (userData.documents) {
        await uploadDocuments(userData.documents, user.id);
      }
      delete userData.documents;

      if (user.role === "charter" && userData.phone_number !== undefined) {
        userData.phone_numbers = [userData.phone_number];
        delete userData.phone_number;
      }

      // update role specific info
      if (user.role === "skipper") {
        await updateSkipperInfo(user.id, userData);
      } else if (user.role === "charter") {
        await updateCharterInfo(user.id, userData);
      }

      await fetchUserProfile(user.id);
    } catch (error) {
      console.error("Failed to update profile:", error);

      // if its an email error return
      if ((error as any)?.message?.includes("email address has already been registered")) {
        throw error;
      }

      if ((error as any)?.status !== 409) {
        // Only show error for non-conflict errors, as conflicts will be handled by caller
        toast.error("Failed to update profile");
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Updates user data silently without triggering loading states or API calls
   */
  const updateUserDataSilently = (userData: Partial<User>): void => {
    if (!user) return;

    setUser(prevUser => {
      if (!prevUser) return prevUser;
      return {
        ...prevUser,
        ...userData
      };
    });
  };

  /**
   * Refreshes the current user's profile data
   */
  const refreshUserData = useCallback(async (): Promise<void> => {
    try {
      const { data } = await supabase.auth.getSession();
      const userId = data.session?.user?.id || user?.id;

      if (userId) {
        await fetchUserProfile(userId);
      } else {
        console.warn("Cannot refresh user data: No user ID available");
      }
    } catch (error) {
      console.error("Error refreshing user data:", error);
    }
  }, [user?.id]);

  const fetchAndTransformMessages = async (): Promise<Map<string, MessageProps[]>> => {
    if (!user?.id) return new Map();

    // Skippers also pull broadcast rows
    const filterParts = [
      `from_user_id.eq.${user.id}`,
      `to_user_id.eq.${user.id}`,
    ];
    if (user.role === "skipper") {
      filterParts.push(`and(broadcast.eq.true,to_user_id.is.null)`);
    }

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .or(filterParts.join(","))
      .order("sent_at", { ascending: false });

    if (error) {
      console.error("fetchAndTransformMessages error:", error);
      return new Map();
    }

    // Hide broadcasts that was sent yourself
    const visible = (data ?? []).filter(
      (m: any) => !(m.from_user_id === user.id && m.to_user_id == null)
    );

    normalizeReadFlags(visible, user.id);

    const byOtherUser = new Map<string, any[]>();
    visible.forEach((m: any) => {
      const otherId = m.from_user_id === user.id ? m.to_user_id : m.from_user_id;
      if (!byOtherUser.has(otherId)) byOtherUser.set(otherId, []);
      byOtherUser.get(otherId)!.push(m);
    });

    const otherIds = Array.from(byOtherUser.keys());
    let usersById = new Map<string, { name: string; role: string }>();
    if (otherIds.length) {
      const { data: users, error: uErr } = await supabaseAdmin
        .from("users")
        .select("id,name,role")
        .in("id", otherIds);

      if (uErr) {
        console.error("fetch users (for messages) error:", uErr);
      } else {
        usersById = new Map(
          (users ?? []).map((u: any) => [u.id, { name: u.name, role: u.role }])
        );
      }
    }

    const result = new Map<string, MessageProps[]>();
    for (const [otherId, list] of byOtherUser.entries()) {
      const u = usersById.get(otherId) || { name: otherId, role: "charter" };

      const transformed: MessageProps[] = list.map((msg: any) => ({
        id: msg.id,
        from_user_id: msg.from_user_id,
        from_user_name:
          msg.from_user_id === otherId ? u.name : (user.name ?? msg.from_user_id),
        to_user_id: msg.to_user_id,
        to_user_name:
          msg.to_user_id === otherId ? u.name : (user.name ?? ""),
        message: msg.message,
        sent_at: new Date(msg.sent_at),
        read: msg.read ?? {},
        sentByMe: msg.from_user_id === user.id,
        role: ["skipper", "charter", "admin"].includes(u.role)
          ? (u.role as "skipper" | "charter" | "admin")
          : "charter",
        isAdminMessage: u.role === "admin",
      }));

      result.set(otherId, transformed);
    }

    return result;
  };

  const markConversationRead = async (otherUserId: string, messages: MessageProps[]) => {
    if (!user?.id) return;

    const unread = messages.filter(
      (m) => !m.sentByMe && (m.read?.[user.id] !== true)
    );

    if (unread.length === 0) return;

    await Promise.all(
      unread.map((m) => {
        const nextRead = { ...(m.read ?? {}), [user.id]: true };
        return supabase
          .from("messages")
          .update({ read: nextRead })
          .eq("id", m.id);
      })
    );
  };

  const fetchMessagesGrouped = async (): Promise<Map<string, MessageProps[]>> => {
    if (!user?.id) return new Map();

    const filterParts = [
      `from_user_id.eq.${user.id}`,
      `to_user_id.eq.${user.id}`,
    ];
    if (user.role === "skipper") {
      filterParts.push(`and(broadcast.eq.true,to_user_id.is.null)`);
    }

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .or(filterParts.join(","))
      .order("sent_at", { ascending: false });

    if (error) {
      console.error("fetchMessagesGrouped error:", error);
      return new Map();
    }

    const visible = (data ?? []).filter(
      (m: any) => !(m.from_user_id === user.id && m.to_user_id == null)
    );

    normalizeReadFlags(visible, user.id);

    const byOther = new Map<string, any[]>();
    visible.forEach((m: any) => {
      const other = m.from_user_id === user.id ? m.to_user_id : m.from_user_id;
      if (!byOther.has(other)) byOther.set(other, []);
      byOther.get(other)!.push(m);
    });

    const otherIds = Array.from(byOther.keys());
    let usersById = new Map<string, { name: string; role: string; phone_number?: string }>();
    if (otherIds.length) {
      const { data: users } = await supabaseAdmin
        .from("users")
        .select("id,name,role,phone_number")
        .in("id", otherIds);
      usersById = new Map(
        (users ?? []).map((u: any) => [u.id, { name: u.name, role: u.role, phone_number: u.phone_number }])
      );
    }

    const out = new Map<string, MessageProps[]>();

    for (const [otherId, list] of byOther.entries()) {
      const other = usersById.get(otherId) ?? { name: otherId, role: "charter" };

      const transformed: MessageProps[] = list.map((m: any) => ({
        id: m.id,
        avatar: undefined,
        message: m.message,
        sent_at: new Date(m.sent_at),
        read: m.read ?? null,
        pinned: Boolean(m.pinned),
        isAdminMessage: other.role === "admin",
        sentByMe: m.from_user_id === user.id,
        role: (["skipper", "charter", "admin"].includes(other.role) ? other.role : "charter") as
          "skipper" | "charter" | "admin",
        from_user_id: m.from_user_id,
        from_user_name: m.from_user_id === otherId ? other.name : (user.name ?? m.from_user_id),
        phone_number: other.phone_number,
        to_user_id: m.to_user_id,
      }));

      out.set(otherId, transformed);
    }

    return out;
  };

  const fetchMessagesFlat = async (): Promise<MessageProps[]> => {
    if (!user?.id) return [];

    const filterParts = [
      `from_user_id.eq.${user.id}`,
      `to_user_id.eq.${user.id}`,
    ];
    if (user.role === "skipper") {
      filterParts.push(`and(broadcast.eq.true,to_user_id.is.null)`);
    }

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .or(filterParts.join(","))
      .order("sent_at", { ascending: false });

    if (error) {
      console.error("fetchMessagesFlat error:", error);
      return [];
    }

    const visible = (data ?? []).filter(
      (m: any) => !(m.from_user_id === user.id && m.to_user_id == null)
    );

    const senderIds = [...new Set(visible.map((m: any) => m.from_user_id).filter((id: string) => id !== user.id))];
    let usersById = new Map<string, string>();
    if (senderIds.length) {
      const { data: users } = await supabaseAdmin
        .from("users")
        .select("id,name")
        .in("id", senderIds);
      usersById = new Map((users ?? []).map((u: any) => [u.id, u.name]));
    }

    return visible.map((m: any) => ({
      id: m.id,
      avatar: undefined,
      message: m.message,
      sent_at: new Date(m.sent_at),
      read: m.read ?? null,
      pinned: Boolean(m.pinned),
      isAdminMessage: false,
      sentByMe: m.from_user_id === user.id,
      role: undefined,
      from_user_id: m.from_user_id,
      from_user_name: m.from_user_id === user.id ? (user.name ?? m.from_user_id) : (usersById.get(m.from_user_id) ?? m.from_user_id),
      phone_number: undefined,
      to_user_id: m.to_user_id,
    }));
  };




  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
        updateUserDataSilently,
        forgotPassword,
        resetPassword,
        isAuthenticated: !!user,
        refreshUserData,
        fetchAllSkippers,
        sendMessage,
        fetchAndTransformMessages,
        markConversationRead,
        fetchMessagesGrouped,
        fetchMessagesFlat,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
