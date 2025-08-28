import React, { useState, useEffect } from "react";
import { ArrowLeft, Check, X, Repeat, Home, Share2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const QuizHeader = ({ current, total }) => {
  const progressPercentage = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-2">
        <p className="font-semibold text-lg">
          Question {current} of {total}
        </p>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
        <div
          className="bg-primary h-4 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progressPercentage}%` }}
        ></div>
      </div>
    </div>
  );
};

const QuizSummary = ({ score, total, userAnswers, onPlayAgain, onGoHome }) => {
  return (
    <div className="text-center">
      <h2 className="text-3xl font-bold mb-4">Quiz Complete!</h2>
      <p className="text-2xl mb-8">
        You scored {score} out of {total}
      </p>

      <div className="text-left mb-8 max-h-60 overflow-y-auto p-4 bg-light-bg dark:bg-dark-bg rounded-lg">
        <h3 className="font-bold text-lg mb-4">Your Answers:</h3>
        {userAnswers.map((item, index) => (
          <div
            key={index}
            className={`flex items-center justify-between p-2 rounded mb-2 ${
              item.isCorrect
                ? "bg-green-100 dark:bg-green-900/50"
                : "bg-red-100 dark:bg-red-900/50"
            }`}
          >
            <span className="truncate pr-4">{item.questionText}</span>
            {item.isCorrect ? (
              <Check className="text-green-500" />
            ) : (
              <X className="text-red-500" />
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-4">
        <button
          onClick={onPlayAgain}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white font-semibold rounded-lg shadow-md hover:bg-primary-dark transition-colors"
        >
          <Repeat size={20} /> Play Again
        </button>
        <button
          onClick={onGoHome}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-500 text-white font-semibold rounded-lg shadow-md hover:bg-gray-600 transition-colors"
        >
          <Home size={20} /> Go to Homepage
        </button>
        <button
          onClick={() => alert("Sharing feature coming soon!")}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-secondary text-light-text font-semibold rounded-lg shadow-md hover:bg-orange-600 transition-colors"
        >
          <Share2 size={20} /> Share Score
        </button>
      </div>
    </div>
  );
};

const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const generateQuizQuestions = (countries) => {
  const questions = [];
  if (!countries || countries.length < 4) return [];

  const countriesWithCapitals = shuffleArray(
    countries.filter((c) => c.capital && c.capital[0])
  );
  const allCountriesShuffled = shuffleArray([...countries]);
  const numQuestions = 10;

  for (let i = 0; i < numQuestions; i++) {
    const questionType = i % 2 === 0 ? "capital" : "flag";

    if (questionType === "capital" && countriesWithCapitals.length >= 4) {
      const [questionCountry, ...incorrectCountries] =
        countriesWithCapitals.splice(0, 4);
      const questionText = `What is the capital of ${questionCountry.name.common}?`;
      const correctAnswer = questionCountry.capital[0];
      const incorrectOptions = incorrectCountries.map((c) => c.capital[0]);
      questions.push({
        type: "capital",
        text: questionText,
        options: shuffleArray([...incorrectOptions, correctAnswer]),
        answer: correctAnswer,
      });
    } else if (allCountriesShuffled.length >= 4) {
      const [questionCountry, ...incorrectCountries] =
        allCountriesShuffled.splice(0, 4);
      const questionText = "Which country's flag is this?";
      const correctAnswer = questionCountry.name.common;
      const image = questionCountry.flags.svg;
      const incorrectOptions = incorrectCountries.map((c) => c.name.common);
      questions.push({
        type: "flag",
        text: questionText,
        image,
        options: shuffleArray([...incorrectOptions, correctAnswer]),
        answer: correctAnswer,
      });
    }
  }
  return questions;
};

const Quiz = () => {
  const [quizState, setQuizState] = useState("playing");
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const onBackToHome = () => {
    navigate("/");
  };

  // Fetch country data and generate the quiz when the component mounts
  useEffect(() => {
    const setupQuiz = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch(
          "https://restcountries.com/v3.1/all?fields=name,capital,flags,cca3"
        );
        if (!response.ok) throw new Error("Failed to fetch country data.");
        const countries = await response.json();
        const questions = generateQuizQuestions(countries);
        if (questions.length === 0)
          throw new Error("Could not generate quiz questions.");
        setQuizQuestions(questions);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    setupQuiz();
  }, []);

  const currentQuestion = quizQuestions[currentQuestionIndex];
  const totalQuestions = quizQuestions.length;

  const handleAnswerClick = (option) => {
    if (selectedAnswer) return;
    const isCorrect = option === currentQuestion.answer;
    setSelectedAnswer(option);
    setUserAnswers((prev) => [
      ...prev,
      { questionText: currentQuestion.text, isCorrect },
    ]);
    if (isCorrect) setScore((prev) => prev + 1);
  };

  const getButtonClass = (option) => {
    if (!selectedAnswer)
      return "bg-light-bg dark:bg-dark-bg hover:bg-gray-200 dark:hover:bg-gray-600";
    if (option === currentQuestion.answer) return "bg-green-500 text-white";
    if (option === selectedAnswer) return "bg-red-500 text-white";
    return "bg-light-bg dark:bg-dark-bg opacity-60";
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    } else {
      setQuizState("summary");
    }
  };

  const handlePlayAgain = () => {
    // Re-trigger the setup effect to get new questions
    const setupQuiz = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch(
          "https://restcountries.com/v3.1/all?fields=name,capital,flags,cca3"
        );
        if (!response.ok) throw new Error("Failed to fetch country data.");
        const countries = await response.json();
        const questions = generateQuizQuestions(countries);
        if (questions.length === 0)
          throw new Error("Could not generate quiz questions.");
        setQuizQuestions(questions);
        setCurrentQuestionIndex(0);
        setScore(0);
        setUserAnswers([]);
        setSelectedAnswer(null);
        setQuizState("playing");
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    setupQuiz();
  };

  if (isLoading) {
    return <p className="text-center text-xl mt-10">Generating Quiz...</p>;
  }

  if (error) {
    return (
      <div className="text-center">
        <p className="text-xl text-red-500 mb-4">{error}</p>
        <button
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gray-500 text-white font-semibold rounded-lg shadow-md hover:bg-gray-600"
        >
          <Home size={20} /> Go to Homepage
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={onBackToHome}
        className="inline-flex items-center gap-2 mb-6 text-lg font-semibold hover:text-primary transition-colors"
      >
        <ArrowLeft size={22} /> Back to Home
      </button>
      <div className="bg-light-card dark:bg-dark-card rounded-lg shadow-2xl p-6 sm:p-8">
        {quizState === "playing" ? (
          <>
            <QuizHeader
              current={currentQuestionIndex + 1}
              total={totalQuestions}
            />
            <div className="mt-8">
              <h2 className="text-2xl md:text-3xl font-bold text-center mb-6 min-h-[3.5rem]">
                {currentQuestion.text}
              </h2>
              {currentQuestion.type === "flag" && (
                <div className="flex justify-center mb-8">
                  <img
                    src={currentQuestion.image}
                    alt="Country flag quiz"
                    className="w-64 h-auto rounded-lg shadow-lg border-4 border-gray-200 dark:border-gray-600"
                  />
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerClick(option)}
                    disabled={!!selectedAnswer}
                    className={`w-full p-4 text-lg font-medium text-left rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary transition-all duration-300 flex items-center justify-between ${getButtonClass(
                      option
                    )}`}
                  >
                    <span>{option}</span>
                    {selectedAnswer === option &&
                      (option === currentQuestion.answer ? (
                        <Check size={24} />
                      ) : (
                        <X size={24} />
                      ))}
                  </button>
                ))}
              </div>
            </div>
            {selectedAnswer && (
              <div className="text-center mt-10">
                <button
                  onClick={handleNextQuestion}
                  className="px-8 py-3 bg-black text-white font-semibold rounded-lg shadow-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-secondary cursor-pointer"
                >
                  Next Question
                </button>
              </div>
            )}
          </>
        ) : (
          <QuizSummary
            score={score}
            total={totalQuestions}
            userAnswers={userAnswers}
            onPlayAgain={handlePlayAgain}
            onGoHome={onBackToHome}
          />
        )}
      </div>
    </div>
  );
};

export default Quiz;
