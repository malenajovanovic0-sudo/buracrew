
import { Search } from "lucide-react";

interface SearchButtonProps {
  isSearching: boolean;
}

const SearchButton = ({ isSearching }: SearchButtonProps) => {
  return (
    <button
      type="submit"
      disabled={isSearching}
      style={{
        width: '100%',
        height: 52,
        borderRadius: 16,
        background: isSearching
          ? 'linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)'
          : 'linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)',
        color: '#FFFFFF',
        fontSize: 15,
        fontWeight: 750,
        letterSpacing: '-0.01em',
        border: 'none',
        boxShadow: '0px 16px 34px rgba(30,79,122,0.18)',
        cursor: isSearching ? 'not-allowed' : 'pointer',
        opacity: isSearching ? 0.75 : 1,
        transition: 'transform 160ms ease, box-shadow 160ms ease',
      }}
      onMouseEnter={(e) => {
        if (!isSearching) {
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0px 22px 50px rgba(30,79,122,0.22)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0px)';
        e.currentTarget.style.boxShadow = '0px 16px 34px rgba(30,79,122,0.18)';
      }}
      onMouseDown={(e) => {
        e.currentTarget.style.transform = 'translateY(0px)';
        e.currentTarget.style.boxShadow = '0px 14px 28px rgba(30,79,122,0.18)';
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = 'translateY(-1px)';
        e.currentTarget.style.boxShadow = '0px 22px 50px rgba(30,79,122,0.22)';
      }}
    >
      {isSearching ? (
        <span className="flex items-center justify-center">
          <div className="h-4 w-4 mr-2 rounded-full border-2 border-t-transparent border-white animate-spin" />
          Finding Best Matches...
        </span>
      ) : (
        <span className="flex items-center justify-center">
          <Search className="mr-2 h-4 w-4" />
          Search for Crew
        </span>
      )}
    </button>
  );
};

export default SearchButton;
