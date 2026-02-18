import { useTheme } from "./ThemeContext";
import lightSvg from "/sun.svg";

const ThemeToggle = () => {
  const { darkMode, setDarkMode } = useTheme();

  const toggleDarkMode = () => setDarkMode(!darkMode);

  return (
    <button
      aria-label="Toggle theme"
      onClick={toggleDarkMode}
      className="border-[2px] border-darkblue dark:bg-transparent w-11 h-11 rounded-full flex items-center justify-center cursor-pointer"
    >
      {!darkMode ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="23"
          viewBox="0 0 22 23"
          fill="none"
        >
          <path
            d="M17.875 10.8126V6.68756"
            stroke="#164997"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M19.9375 8.75006H15.8125"
            stroke="#164997"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.75 3.25006V6.00006"
            stroke="#164997"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.125 4.62506H12.375"
            stroke="#164997"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18.1059 14.0936C17.5769 14.1977 17.039 14.2501 16.4998 14.25C15.2804 14.249 14.0765 13.978 12.9744 13.4563C11.8723 12.9347 10.8994 12.1755 10.1256 11.2331C9.35176 10.2908 8.79626 9.18882 8.49897 8.0063C8.20169 6.82377 8.16999 5.59009 8.40616 4.39386C7.21283 4.83024 6.14868 5.56026 5.31199 6.51651C4.47529 7.47276 3.89302 8.62441 3.61895 9.86512C3.34487 11.1058 3.38782 12.3956 3.74384 13.6153C4.09986 14.835 4.75746 15.9454 5.65592 16.8439C6.55439 17.7423 7.66475 18.3999 8.88447 18.7559C10.1042 19.112 11.394 19.1549 12.6347 18.8808C13.8754 18.6068 15.027 18.0245 15.9833 17.1878C16.9395 16.3511 17.6695 15.287 18.1059 14.0936Z"
            stroke="#164997"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <img
          src={lightSvg}
          alt="Light mode"
          width={22}
          height={22}
          className="dark:block"
        />
      )}
    </button>
  );
};

export default ThemeToggle;
