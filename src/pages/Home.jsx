import React, { useState, useEffect, useMemo } from "react";
import { Sun, Moon, Search, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Custom hook for debouncing a value
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

// A component for a single country card
const CountryCard = ({ country }) => {
  return (
    <div className="bg-light-card dark:bg-dark-card rounded-lg shadow-md overflow-hidden transform hover:scale-105 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 ease-in-out">
      <img
        src={country.flags.svg}
        alt={`Flag of ${country.name.common}`}
        className="w-full h-40 object-cover"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = `https://placehold.co/600x400/EEE/31343C?text=${country.name.common}`;
        }}
      />
      <div className="p-4">
        <h3 className="font-bold text-lg mb-2">{country.name.common}</h3>
        <p className="text-sm text-light-text dark:text-gray-300">
          <span className="font-semibold">Population:</span>{" "}
          {country.population.toLocaleString()}
        </p>
        <p className="text-sm text-light-text dark:text-gray-300">
          <span className="font-semibold">Region:</span> {country.region}
        </p>
        <p className="text-sm text-light-text dark:text-gray-300">
          <span className="font-semibold">Capital:</span>{" "}
          {country.capital ? country.capital[0] : "N/A"}
        </p>
      </div>
    </div>
  );
};

// New Component for the Game Section
const GameSection = ({ countries }) => {
  const navigate = useNavigate();
  const [dailyCountry, setDailyCountry] = useState(null);
  const [questionType, setQuestionType] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    if (countries.length > 0) {
      // Generate a consistent "random" index based on the current date
      const today = new Date();
      const seed =
        today.getFullYear() * 10000 +
        (today.getMonth() + 1) * 100 +
        today.getDate();
      const dailyIndex = seed % countries.length;
      const country = countries[dailyIndex];

      // Ensure the chosen country has a capital for the capital question
      if (seed % 2 === 0 || !country.capital) {
        setQuestionType("flag");
      } else {
        setQuestionType("capital");
      }
      setDailyCountry(country);
      setShowAnswer(false); // Reset answer visibility for the new day
    }
  }, [countries]);

  if (!dailyCountry) {
    return null; // Don't render anything until the daily country is selected
  }

  const question =
    questionType === "flag"
      ? "Which country's flag is this?"
      : `What is the capital of ${dailyCountry.name.common}?`;

  const answer =
    questionType === "flag"
      ? dailyCountry.name.common
      : dailyCountry.capital[0];

  return (
    <div className="mb-12">
      <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-center">
        Test Your Knowledge
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Daily Challenge Card */}
        <div className="bg-light-card dark:bg-dark-card rounded-lg shadow-lg p-6 flex flex-col items-center text-center">
          <h3 className="text-xl font-semibold mb-4 text-primary">
            Daily Challenge
          </h3>
          <p className="text-base sm:text-lg mb-4">{question}</p>
          {questionType === "flag" && (
            <img
              src={dailyCountry.flags.svg}
              alt="Mystery flag"
              className="w-48 h-auto mb-4 border-4 border-gray-200 dark:border-gray-700 rounded-md"
            />
          )}
          <button
            onClick={() => setShowAnswer(!showAnswer)}
            className="text-sm text-gray-500 dark:text-gray-400 hover:underline"
          >
            {showAnswer ? "Hide" : "Show"} Answer
          </button>
          {showAnswer && (
            <p className="mt-4 text-lg font-bold text-green-600 dark:text-green-400 transition-opacity duration-300">
              {answer}
            </p>
          )}
        </div>

        {/* Quiz Zone Card */}
        <div className="bg-light-card dark:bg-dark-card rounded-lg shadow-lg p-6 flex flex-col items-center text-center justify-center">
          <h3 className="text-xl font-semibold mb-4 text-primary">Quiz Zone</h3>
          <p className="mb-6 text-base">
            Ready for a bigger challenge? Enter the quiz zone for timed
            challenges, multiple-choice questions, and more!
          </p>
          <button
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-dark-text font-semibold rounded-lg shadow-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-opacity-50 transition-colors cursor-pointer"
            onClick={() => navigate("/quiz")}
          >
            Start a Quiz <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const Home = () => {
  const [theme, setTheme] = useState("light");
  const [countries, setCountries] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [sortBy, setSortBy] = useState("alpha-asc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visibleCount, setVisibleCount] = useState(15);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    const savedTheme = localStorage.getItem("trivia-theme");
    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (savedTheme) setTheme(savedTheme);
    else if (prefersDark) setTheme("dark");
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem("trivia-theme", theme);
  }, [theme]);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(
          "https://restcountries.com/v3.1/all?fields=name,capital,region,population,flags,cca3"
        );
        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        data.sort((a, b) => a.name.common.localeCompare(b.name.common));
        setCountries(data);
      } catch (e) {
        setError("Failed to fetch country data. Please try again later.");
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchCountries();
  }, []);

  const processedCountries = useMemo(() => {
    let filtered = countries;
    if (debouncedSearchTerm) {
      filtered = filtered.filter((c) =>
        c.name.common.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
      );
    }
    if (selectedRegion !== "All") {
      filtered = filtered.filter((c) => c.region === selectedRegion);
    }
    const sorted = [...filtered];
    switch (sortBy) {
      case "pop-desc":
        sorted.sort((a, b) => b.population - a.population);
        break;
      case "pop-asc":
        sorted.sort((a, b) => a.population - b.population);
        break;
      case "alpha-desc":
        sorted.sort((a, b) => b.name.common.localeCompare(a.name.common));
        break;
      case "alpha-asc":
      default:
        sorted.sort((a, b) => a.name.common.localeCompare(b.name.common));
        break;
    }
    return sorted;
  }, [countries, debouncedSearchTerm, selectedRegion, sortBy]);

  useEffect(() => {
    setVisibleCount(15);
  }, [debouncedSearchTerm, selectedRegion, sortBy]);

  const regions = useMemo(
    () => ["All", ...[...new Set(countries.map((c) => c.region))].sort()],
    [countries]
  );

  const toggleTheme = () =>
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  const handleShowMore = () => setVisibleCount((prev) => prev + 15);

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text transition-colors duration-500 font-sans">
      <header className="shadow-md bg-light-card dark:bg-dark-card transition-colors duration-500 sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <h1 className="text-2xl sm:text-3xl font-bold text-primary">
              Global Trivia
            </h1>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 focus:outline-none"
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Moon size={24} /> : <Sun size={24} />}
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        {!loading && <GameSection countries={countries} />}

        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-5 w-5 text-gray-400" />
            </span>
            <input
              type="text"
              placeholder="Search for a country..."
              className="w-full p-3 pl-10 text-base bg-light-card dark:bg-dark-card rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-secondary"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="w-full sm:w-48 p-3 text-base bg-light-card dark:bg-dark-card rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === "All" ? "All Regions" : r}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full sm:w-56 p-3 text-base bg-light-card dark:bg-dark-card rounded-lg shadow-md focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="alpha-asc">Sort by Name (A-Z)</option>
            <option value="alpha-desc">Sort by Name (Z-A)</option>
            <option value="pop-desc">Sort by Population (High-Low)</option>
            <option value="pop-asc">Sort by Population (Low-High)</option>
          </select>
        </div>

        {loading && (
          <p className="text-center text-xl mt-10">Loading countries...</p>
        )}
        {error && (
          <p className="text-center text-xl text-red-500 mt-10">{error}</p>
        )}

        {!loading && !error && processedCountries.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {processedCountries.slice(0, visibleCount).map((country) => (
              <CountryCard key={country.cca3} country={country} />
            ))}
          </div>
        )}

        {!loading && !error && processedCountries.length === 0 && (
          <p className="text-center text-xl text-gray-500 dark:text-gray-400 mt-10">
            No countries found matching your criteria.
          </p>
        )}

        {!loading && !error && processedCountries.length > visibleCount && (
          <div className="text-center mt-8">
            <button
              onClick={handleShowMore}
              className="px-6 py-3 bg-primary text-dark-text font-semibold rounded-lg shadow-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-opacity-50 transition-colors"
            >
              Show More
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
