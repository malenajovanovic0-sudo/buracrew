import DashboardLayout from "@/components/layout/DashboardLayout";
import SettingsTabContent from "@/components/dashboard/skipper/SettingsTabContent";

const SettingsPage = () => {
    return (
        <DashboardLayout>
            <div className="flex-1 p-8 pt-6">
                <SettingsTabContent />
            </div>
        </DashboardLayout>
    );
};

export default SettingsPage;
