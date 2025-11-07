import React, {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Styles from "./PromptTab.module.css";
import InputBoxComponent from "../../../../shared/components/input_component/InputBoxComponent";
import DefaultPrompts from "./default_prompts/DefaultPrompts";
import { contextData } from "../../../../contexts/MainContext";
import { useLocation } from "react-router-dom";
import Show from "../../../../shared/components/show/Show";
import RecentQueryIcon from "../../../../assets/svgs/loan-performance/RecentQueryIcon.svg";
import { TbRefresh } from "react-icons/tb";
import CopyToClipboard from "react-copy-to-clipboard";
import {
  MdKeyboardDoubleArrowDown,
  MdKeyboardDoubleArrowUp,
  MdOutlineCheck,
} from "react-icons/md";
import copyIcon from "../../../../assets/svgs/copy.svg";
import { RiSparkling2Line } from "react-icons/ri";
import expand_open from "../../../../assets/svgs/expand_open.svg";
import expand_close from "../../../../assets/svgs/expand_close.svg";
import Descriptive from "../../../../shared/components/common_charts/descriptive_answer/Descriptive";
import BarChart from "../../../../shared/components/common_charts/bar_chart/BarChart";
import LineChart from "../../../../shared/components/common_charts/line_chart/LineChart";
import PieChart from "../../../../shared/components/common_charts/pie_chart/PieChart";
import DoubleStackBar from "../../../../shared/components/common_charts/double_stack_bar/DoubleStackBar";
import MultiLine from "../../../../shared/components/common_charts/line_chart/MultiLine";
import DonutChart from "../../../../shared/components/common_charts/donut_chart/DonutChart";
import fillStar from "../../../../assets/svgs/star.svg";
import starIcon from "../../../../assets/svgs/favStar.svg";
import refreshIcon from "../../../../assets/svgs/refresh.svg";
import TableChart from "../../../../shared/components/common_charts/table_chart/TableChart";
import { fetchApi } from "../../../../shared/services/http/HttpMethod";
import { url } from "../../../../environments/api_urls";
import { actBody } from "../../../../shared/constants/activityBody";
import { FaAnglesDown, FaAnglesUp } from "react-icons/fa6";
import answerLoader from "../../../../assets/svgs/Flow 8.gif";
import { IoArrowDown, IoArrowUp } from "react-icons/io5";
import scroll from "../../../../assets/svgs/scrollup-down.svg";
import moment from "moment";
import Loader from "../../../../shared/components/loader/Loader";

export const useClickOutsideHandler = (
  inputContainerRef,
  recentTrendingQueries,
  setRecentTrendingQueries
) => {
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        inputContainerRef.current &&
        !inputContainerRef.current.contains(event.target)
      ) {
        setRecentTrendingQueries((prevState) => ({
          ...prevState,
          open: false,
        }));
      }
    }

    if (recentTrendingQueries.open) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [recentTrendingQueries.open, inputContainerRef, setRecentTrendingQueries]);
};

export const getMessagesForTab = (
  allPaths,
  currentPath,
  LoaderMsg1,
  LoaderMsg2,
  LoaderMsg3
) => {
  if (allPaths[currentPath] === 1) return LoaderMsg1;
  if (allPaths[currentPath] === 2) return LoaderMsg2;
  if (allPaths[currentPath] === 3) return LoaderMsg3;
  return [];
};

export const setMinHeightForChartElements = () => {
  const elements = document.getElementsByClassName("chart-min-height-wrapper");
  if (elements) {
    [...elements]?.forEach((elem) => {
      const heightToChangeElement = elem.children[1];
      if (heightToChangeElement) {
        heightToChangeElement.style.minHeight = "200px";
      } else {
        console.log("no height to change element");
      }
    });
  }
};

export const fetchRecentAndTrendingQueries = async ({
  fetchApi,
  url,
  allPaths,
  currentPath,
  setRecentTrendingQueries,
}) => {
  try {
    const token = sessionStorage.getItem("token");
    const userId = sessionStorage.getItem("userName");
    const tabId = sessionStorage.getItem("tabId");

    const [recentResult, trendingResult] = await Promise.allSettled([
      fetchApi("POST", url.queries.getRecentQuestions, false, {
        dataset_id: tabId,
        username: userId,
      }),
    ]);

    let recentQuestions = [];
    let trendingQuestions = [];

    if (recentResult.status === "fulfilled" && recentResult.value) {
      const apiData = recentResult.value?.data;

      if (Array.isArray(apiData)) {
        recentQuestions = apiData.map((item) => ({
          chat_question: item.question,
          emp_id: item.emp_id,
          created_date: item.created_date,
        }));
      } else {
        recentQuestions = [];
      }
    } else {
      console.error(
        "Failed to fetch RECENT questions:",
        recentResult.reason || "Unknown error"
      );
    }

    setRecentTrendingQueries((prevState) => ({
      ...prevState,
      recent: recentQuestions,
      trending: trendingQuestions,
    }));
  } catch (error) {
    console.error("General error in fetchRecentAndTrendingQueries:", error);

    setRecentTrendingQueries({
      open: false,
      recent: [],
      trending: [],
    });
  }
};

export const displayMessages = (
  allPaths,
  currentPath,
  LoaderMsg1,
  LoaderMsg2,
  LoaderMsg3,
  setCurrentMessage
) => {
  const messages = getMessagesForTab(
    allPaths,
    currentPath,
    LoaderMsg1,
    LoaderMsg2,
    LoaderMsg3
  );

  if (messages?.length > 0) {
    setCurrentMessage(messages[0]);
  }

  let messageIndex = 1;
  const timings = [2500, 2000, 2000, 2000];
  const intervalId = setInterval(() => {
    if (messageIndex < messages.length) {
      setCurrentMessage(messages[messageIndex]);
      messageIndex++;
    } else {
      clearInterval(intervalId);
    }
  }, timings[messageIndex] || 2000);

  return intervalId;
};

export const handleCopy = (setCopied, i, quesORres) => {
  if (quesORres === "question") {
    setCopied({
      copiedId: null,
      isClicked: false,
      copiedIndex: i,
      isQuestionClicked: true,
    });
  } else if (quesORres === "response") {
    setCopied({
      copiedId: null,
      isClicked: true,
      copiedIndex: i,
      isQuestionClicked: false,
    });
  }

  setTimeout(() => {
    setCopied({
      copiedId: null,
      isClicked: false,
      isQuestionClicked: false,
    });
  }, 1500);
};
export const fetchAllQuestions = async ({
  setIsLoading,
  setDefaultData,
  fetchApi,
  url,
  path,
  defaultData,
  actBody,
  moduleNames,
}) => {
  setIsLoading(true);

  const dataset_id = sessionStorage.getItem("tabId");
  const username = sessionStorage.getItem('userName');

  try {
    const body = {
      username,
      dataset_id
    };

    const apiResponse = await fetchApi("POST", url.prompt.getAllQuestions, false, body);
    // console.log("fetchAllQuestions apiResponse ->", apiResponse);

    if (Array.isArray(apiResponse) && apiResponse.length > 0) {
      const apiQueries = apiResponse
        .filter(item => item?.success)
        .map(item => ({
          question_id: item.ChatHistory_id,
          question: item.question,
          visualization: item.visualization,
          data_preview: item.visualization.data,
          response: item.response,
          sql_query: item.sql_query
        }))
        .sort((a, b) => b.question_id - a.question_id);

      setDefaultData(prevData => ({
        ...prevData,
        queries: apiQueries
      }));


    } else {
      setDefaultData(prevData => ({
        ...prevData,
        queries: []
      }));
    }
  } catch (error) {
    console.error("Error fetching questions:", error);
    setDefaultData(prevData => ({
      ...prevData,
      queries: []
    }));
  } finally {
    setIsLoading(false);
  }
};

export const handleClickFavourite = async ({
  item,
  fetchApi,
  url,
  setIsLoading,
  setFavouriteStars,
  onSuccess,
  defaultData,
  setDefaultData
}) => {
  setIsLoading(true);

  try {
    const favouriteRespo = await fetchApi("POST", url.prompt.favourite, false, {
      "ChatHistory_id": item?.chat_history_id,
    });
    if (favouriteRespo.success) {
      setIsLoading(false);
      if (onSuccess) {
        setIsLoading(false);
        onSuccess();
      }
    }
    setFavouriteStars((prev) => ({
      ...prev,
      [item.chat_history_id]: !prev[item.chat_history_id],
    }));
    await fetchAllQuestions({
      setIsLoading,
      setDefaultData,
      fetchApi,
      url,
      // path,
      defaultData,
      // actBody,
      // moduleNames,
    });

  } catch (error) {
    console.error(error);
    setIsLoading(false);
  }
};

export const handleSubmiQuery = async (
  question,
  setAnswers,
  setHitQuestion,
  setFirstRender,
  allPaths,
  currentPath,
  promptText,
  firstRender,
  setLoaderState,
  tabId
) => {
  setAnswers((prevAnswers) => {
    const tabId = sessionStorage.getItem("tabId");
    const key = `answerTab${tabId}`;
    return {
      ...prevAnswers,
      [key]: [
        ...(prevAnswers[key] || []),
        {
          question: question ?? promptText,
        },
      ],
    };
  });

  setHitQuestion((prevQuestion) => ({
    ...prevQuestion,
    queryToHit: question || "",
    clicked: !prevQuestion.clicked,
  }));

  if (firstRender) {
    setFirstRender(false);
  }
};

export const handleClearChat = (setAnswers, allPaths, currentPath, tabId) => {
  setAnswers((prevAnswers) => {
    const key = `answerTab${tabId}`;
    return {
      ...prevAnswers,
      [key]: [],
    };
  });
};

const transformStackedBarData = (rawData) => {
  if (!Array.isArray(rawData) || rawData.length === 0) return [];

  const dataObj = rawData[0];

  if (dataObj?.PrimaryCategory && dataObj?.Series) {
    const categories = dataObj.PrimaryCategory;
    const series = dataObj.Series;

    // Transform to the format expected by stacked bar chart
    const transformedData = categories.map((category, categoryIndex) => {
      const item = { category };

      // Calculate total for this category to compute percentages
      let categoryTotal = 0;
      series.forEach((s) => {
        const value = s.data[categoryIndex] || 0;
        categoryTotal += value;
      });

      // Add each series value as percentage of category total
      series.forEach((s) => {
        const value = s.data[categoryIndex] || 0;

        // FIXED: Always add the property, even if value is 0 or percentage is 0
        if (categoryTotal > 0) {
          const percentage = (value / categoryTotal) * 100;
          item[s.name] = Number(percentage.toFixed(2));
        } else {
          // If category total is 0, set all values to 0
          item[s.name] = 0;
        }
      });

      return item;
    });

    // Filter out categories with no data (optional - remove if you want all categories)
    const filteredData = transformedData.filter(item => {
      const keys = Object.keys(item).filter(key => key !== 'category');
      const hasData = keys.some(key => item[key] > 0);
      return hasData;
    });
    return filteredData;
  }

  return rawData;
};
// Transform the API response data to DoubleStackBar format
const transformStackedBarForComponent = (rawData) => {
  if (!Array.isArray(rawData) || rawData.length === 0) return [];

  const dataObj = rawData[0];

  // Check if it's the nested API format
  if (dataObj?.PrimaryCategory && dataObj?.Series) {
    const categories = dataObj.PrimaryCategory;
    const series = dataObj.Series;

    // Transform to flat array format
    const transformedData = categories.map((category, categoryIndex) => {
      const item = {
        category: category // First key for labels
      };

      // Add each series value
      series.forEach((s) => {
        const value = s.data[categoryIndex] || 0;

        // Calculate percentage if you need it
        let categoryTotal = 0;
        series.forEach((s) => {
          categoryTotal += s.data[categoryIndex] || 0;
        });

        if (categoryTotal > 0) {
          const percentage = (value / categoryTotal) * 100;
          item[s.name] = Number(percentage.toFixed(2)); // Store as percentage
        } else {
          item[s.name] = 0;
        }
      });

      return item;
    });
    return transformedData;
  }

  // Already in correct format
  return rawData;
};
export const fetchQueryResponse = async ({
  question,
  hitQuestion,
  promptText,
  currentTabAnswers,
  sessionStorage,
  allPaths,
  currentPath,
  setPromptText,
  setLoading,
  fetchApi,
  url,
  setAnswers,
  setAnalyzedata,
  actBody,
  moduleNames,
  setSessionId,
  setFetchLeftHistory,
  setLoaderState,
  NewChatId,
  setNewChatId,
  tabId,
}) => {
  const chatIdKey = `chat_id_${tabId}`;
  const sessionIdKey = `session_id_${tabId}`;
  const historyIdKey = `history_id_${tabId}`;

  const name = sessionStorage.getItem("userName");

  let currentSessionId = null;
  const storedSessionId = sessionStorage.getItem(sessionIdKey);

  if (storedSessionId) {
    currentSessionId = storedSessionId;
  }

  const bodyToSend = {
    question: hitQuestion?.queryToHit || promptText,
    username: name,
    session_id: currentSessionId,
  };

  setPromptText("");
  setLoading(true);


  try {
    const response = await fetchApi(
      "POST",
      url.prompt.hitQuery.replace("id", tabId),
      false,
      bodyToSend
    );

    const raw = response || {};
    const Success = raw.Success ?? raw.success ?? false;

    // CHECK IF SUCCESS IS FALSE - DO THIS FIRST
    if (!Success) {
      const errorMessage = raw.message || raw.error || "Sorry, an error occurred while processing your query. Please try again.";
      const responseQuestion = raw.question ?? raw.Question ?? bodyToSend.question;
      const chat_history_id = raw.chat_history_id ?? raw.ChatHistory_id ?? null;

      setAnswers((prevAnswers) => {
        const key = `answerTab${tabId}`;
        const prevData = { ...prevAnswers };

        const errorItem = {
          visualization_type: "error",
          message: errorMessage,
          question: responseQuestion,
          chat_history_id: chat_history_id,
        };

        if (!prevData[key]) prevData[key] = [];
        const lastIndex = prevData[key].length - 1;

        if (lastIndex >= 0 && prevData[key][lastIndex] && !prevData[key][lastIndex].visualization_type) {
          prevData[key][lastIndex] = errorItem;
        } else {
          prevData[key].push(errorItem);
        }

        return prevData;
      });

      setLoading(false);
      setLoaderState(false);
      return;
    }

    const responseQuestion = raw.question ?? raw.Question ?? bodyToSend.question;
    const new_chat_id = raw.new_chat_id ?? raw.newChatId ?? null;
    const chat_history_id = raw.chat_history_id ?? raw.ChatHistory_id ?? null;
    const returned_query = raw.returned_query ?? raw.sql_query ?? raw.returnedQuery ?? "";
    const query_status = raw.query_status ?? raw.queryStatus ?? null;

    const visualization = raw.visualization ?? null;
    const visualization_status = raw.visualization_status ?? null;

    let responseText = raw.response || raw.responseText || raw.response_text || "";

    const mainResponse = typeof responseText === 'string' ? responseText :
      Array.isArray(responseText) ? responseText[0] :
        raw.response || "";

    const viz = visualization || {};
    const visualizationType = viz.visualization_type || viz.type || "descriptive";
    const chart_description = viz.chart_description || raw.response || "";
    const data_description = viz.data_description || "";

    const multilineRaw = viz.multiline || "No";
    const multiLine = String(multilineRaw).trim().toLowerCase() === "yes";

    const rawData = Array.isArray(viz.data) ? viz.data :
      Array.isArray(raw.data) ? raw.data :
        [];

    const insights = Array.isArray(viz.insights) ? viz.insights :
      Array.isArray(raw.insights) ? raw.insights :
        [];

    const expandable_insights = Array.isArray(viz.expandable_insights) ?
      viz.expandable_insights :
      [];

    const normalizeData = (arr, vizType, multiline = false) => {
      if (!Array.isArray(arr) || arr.length === 0) return [];

      const normalizedType = typeof vizType === 'string' ? vizType.toLowerCase() : '';

      if (normalizedType.includes('stacked bar chart')) {
        return rawData;
      }

      if (normalizedType.includes('trend') || normalizedType.includes('line')) {
        if (multiline === true) {
          return arr.map((item) => {
            if (item && typeof item === 'object') {
              return { ...item };
            }
            return item;
          });
        }
        else {
          return arr.map((item) => {
            if (item && typeof item === 'object') {
              return { ...item };
            }
            return item;
          });
        }
      }

      if (normalizedType.includes('simple bar chart')) {
        return arr.map((item) => {
          if (item && typeof item === 'object') {
            return { ...item };
          }
          return item;
        });
      }

      if (normalizedType.includes('doughnut') || normalizedType.includes('pie')) {
        return arr.map((item) => {
          if (item && typeof item === 'object') {
            const valueFields = ['value', 'percentage', 'count', 'unit'];
            const labelField = Object.keys(item).find(
              key => !valueFields.includes(key.toLowerCase()) &&
                item[key] !== null &&
                item[key] !== undefined
            );
            return {
              name: labelField ? String(item[labelField]) : '',
              value: parseFloat(item.value || item.percentage || item.count || 0),
              unit: item.unit || '%',
              ...item
            };
          }
          return item;
        });
      }

      return arr;
    };

    const normalizedData = normalizeData(rawData, visualizationType, multiLine);

    const mapVizType = (type) => {
      const normalizedType = typeof type === 'string' ? type.toLowerCase() : '';
      switch (normalizedType) {
        case "doughnut chart":
        case "doughnut":
          return "doughnut chart";
        case "simple bar chart":
        case "simple bar chart":
          return "simple bar chart";
        case "comparison bar chart":
          return "comparison bar chart";
        case "trend chart":
          return "trend chart";
        case "multi line trend chart":
          return "multi line trend chart";
        case "pie chart":
          return "pie chart";
        case "stacked bar chart":
        case "stacked bar chart":
          return "stacked bar chart";
        case "table":
        case "table chart":
          return "table";
        case "descriptive":
          return "descriptive";
        default:
          return "descriptive";
      }
    };

    const finalVizType = mapVizType(visualizationType);

    setAnswers((prevAnswers) => {
      const key = `answerTab${tabId}`;
      const prevData = { ...prevAnswers };

      const newItem = {
        question: responseQuestion,
        chart_description: chart_description,
        data_description: data_description || mainResponse,
        answer: normalizedData,
        returned_query: returned_query,
        visualization_type: finalVizType,
        insights: insights,
        expandable_insights: expandable_insights,
        data: normalizedData,
        chat_history_id: chat_history_id,
        visualization_status: visualization_status,
        message: mainResponse,
        multiLine: multiLine,
        response: response.response
      };

      if (!prevData[key]) prevData[key] = [];
      const lastIndex = prevData[key].length - 1;

      if (lastIndex >= 0 && prevData[key][lastIndex] && !prevData[key][lastIndex].visualization_type) {
        prevData[key][lastIndex] = newItem;
      } else {
        prevData[key].push(newItem);
      }

      return prevData;
    });

    setAnalyzedata((prevData) => {
      const key = `analyzeTab${tabId}`;
      return {
        ...prevData,
        [key]: [
          ...(prevData[key] || []),
          {
            responseJson: insights,
            queryText: returned_query,
            question: responseQuestion,
            responseText: mainResponse,
            query_status: query_status,
            visualization: visualization_status,
            chat_history_id: chat_history_id,
          },
        ],
      };
    });

    if (new_chat_id && !storedSessionId) {
      sessionStorage.setItem(sessionIdKey, new_chat_id);
      setSessionId(new_chat_id);
    }

    setLoading(false);
    setLoaderState(false);

  } catch (error) {
    console.error("Error in fetchQueryResponse:", error);

    setAnswers((prevAnswers) => {
      const key = `answerTab${tabId}`;
      const prevData = { ...prevAnswers };
      const lastIndex = prevData[key]?.length - 1;

      if (lastIndex >= 0 && prevData[key]) {
        prevData[key][lastIndex] = {
          visualization_type: "No Visualization",
          message: "Sorry, No data found for the requested query. Please try a different question.",
          question: bodyToSend?.question,
        };
      }
      return prevData;
    });

    setLoading(false);
    setLoaderState(false);
  }
};

export const handleScrollBtn = (
  direction,
  scrollPosition,
  setScrollPosition
) => {
  let targetElement;

  if (direction === "bottom") {
    targetElement = document.getElementById("last-answer");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "end" });
      setScrollPosition("bottom");
    }
  } else if (direction === "top") {
    targetElement = document.getElementById("top-container");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
      setScrollPosition("top");
    }
  }
};

export const handleRefresh = () => {
  sessionStorage.removeItem("chat_id_1");
  sessionStorage.removeItem("chat_id_2");
  sessionStorage.removeItem("chat_id_3");
  sessionStorage.removeItem("session_id_1");
  sessionStorage.removeItem("session_id_2");
  sessionStorage.removeItem("session_id_3");
};

const PromptTab = () => {
  const {
    setAnalyzedata,
    answers,
    setAnswers,
    setFetchLeftHistory,
    setFavouriteStars,
    favouriteStars,
    setfavoriteList,
    favoriteList,
    setCurrentTab
  } = useContext(contextData);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedInsights, setExpandedInsights] = useState({});
  const [isOpen, setIsOpen] = useState(true);
  const [promptText, setPromptText] = useState("");
  const [scrollPosition, setScrollPosition] = useState("top");
  const [loading, setLoading] = useState(false);
  const [firstRender, setFirstRender] = useState(true);
  const [showDashboard, setShowDashboard] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");
  const [sessionId, setSessionId] = useState(null);
  const [refreshQueries, setRefreshQueries] = useState(false);
  const [defaultData, setDefaultData] = useState({
    line: { data: [] },
    multLine: { data: [] },
    multiBar: { data: [] },
    multiStack: { data: [] },
    donut: { data: [] },
    bubble: { data: [] },
    bar: { data: [] },
    change: true,
    queries: []
  });
  const [hitQuestion, setHitQuestion] = useState({
    clicked: false,
    queryToHit: "",
  });
  const { setLoaderState } = useContext(contextData);

  const [copid, setCopied] = useState({
    copiedId: null,
    isClicked: false,
    isQuestionClicked: false,
    copiedIndex: null,
  });
  const [showInsights, setShowInsights] = useState(false);
  const [showInsightsID, setshowInsightsID] = useState(null);

  const toggleInsight = (i) => {
    setExpandedInsights((prevState) => ({
      ...prevState,
      [i]: !prevState[i],
    }));
  };


  const [expandable, setExpandable] = useState(false);
  const [recentTrendingQueries, setRecentTrendingQueries] = useState({
    open: false,
    recent: [],
    trending: [],
    recentViewAll: false,
    trendingViewAll: false,
  });

  const [NewChatId, setNewChatId] = useState(null);
  const [isRefreshed, setisRefreshed] = useState(false);

  const currentPath = useLocation()?.pathname;
  const location = useLocation();

  const userName = sessionStorage.getItem("userName");
  const userFirstName = sessionStorage.getItem("firstName");
  const tabId = (parseInt(sessionStorage.getItem('tabId')))
  sessionStorage.setItem("user_name", userName);

  useEffect(() => {
    if (typeof setCurrentTab === 'function') setCurrentTab(tabId);
  }, [setCurrentTab, tabId]);

  useEffect(() => {
    window.addEventListener("beforeunload", handleRefresh);

    return () => {
      window.removeEventListener("beforeunload", handleRefresh);
    };
  }, []);

  const empId = sessionStorage.getItem("userName");
  const allPaths = {
    "/main/prompt/loan-performance": 1,
  };
  const moduleNames = {
    "/main/prompt/loan-performance": "Loan Performance",
  };


  const currentTabAnswers = answers[`answerTab${tabId}`] || [];

  const style = {
    width: "80px",
    zIndex: "11111",
  };

  const LoaderMsg1 = [
    "Your request is being received and queued for analysis...",
    "We're analyzing the sale data to extract insights...",
    "Processing the sale information for visualization...",
    "Visualizations are being generated and will be displayed soon...",
  ];

  const LoaderMsg2 = [
    "Your request is being received and queued for analysis...",
    "We're analyzing the customer service data to extract insights...",
    "Processing the customer service information for visualization...",
    "Visualizations are being generated and will be displayed soon...",
  ];

  const LoaderMsg3 = [
    "Your request is being received and queued for analysis...",
    "We're analyzing the bank reconciliation data to extract insights...",
    "Processing the bank reconciliation information for visualization...",
    "Visualizations are being generated and will be displayed soon...",
  ];

  const submitQuery = (question) => {
    handleSubmiQuery(
      question,
      setAnswers,
      setHitQuestion,
      setFirstRender,
      allPaths,
      currentPath,
      promptText,
      firstRender,
      setLoaderState,
      tabId
    );
  };

  const handleInputFocus = () => {
    setRecentTrendingQueries((prevState) => ({
      ...prevState,
      open: !prevState.open,
    }));
    setisRefreshed(true);
  };

  const RecentTrending = () => {
    const [expandedSections, setExpandedSections] = useState({
      recent: false,
      trending: false,
    });

    const questionsObj = [
      {
        questionType: "My Recent Queries",
        key: "recent",
        questionList: recentTrendingQueries?.recent || [],
      },
      {
        questionType: "Trending Queries",
        key: "trending",
        questionList: recentTrendingQueries?.trending || [],
      },
    ];

    const toggleViewAll = (key) => {
      setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
      <div
        key={showDashboard}
        style={{
          width:
            currentTabAnswers?.length === 0 && showDashboard
              ? "58vw"
              : currentTabAnswers?.length === 0 && !showDashboard
                ? "47.8vw"
                : "58vw",
          left:
            currentTabAnswers?.length === 0 && showDashboard
              ? "5.2vw"
              : currentTabAnswers?.length === 0 && !showDashboard
                ? "4.3vw"
                : "5.2vw",
        }}
        className={`${Styles["recent-trending-container"]} ${currentTabAnswers?.length === 0
          ? Styles["top-recent-trending"]
          : Styles["bottom-recent-trending"]
          }`}
      >
        {questionsObj?.map((ques, index) => {
          const isExpanded = expandedSections[ques.key];
          const displayedQuestions = isExpanded
            ? ques?.questionList
            : ques?.questionList?.slice(0, 3);

          return (
            <div className={Styles["question-type-container"]} key={index}>
              {ques?.questionList.length > 0 && (
                <p className={Styles["question-type"]}>{ques.questionType}</p>
              )}
              <div className={Styles["question-list-container"]}>
                {displayedQuestions.map((item, innerIndex) => (
                  <div
                    key={innerIndex}
                    className={Styles["tre-recent-question"]}
                    onClick={() => {
                      submitQuery(item?.chat_question);
                      setRecentTrendingQueries((prevState) => ({
                        ...prevState,
                        open: false,
                      }));
                    }}
                  >
                    <img
                      src={RecentQueryIcon}
                      alt="icon"
                      width={15}
                      height={15}
                    />
                    <span className={Styles["question-list-text"]}>
                      {item?.chat_question}
                    </span>
                  </div>
                ))}
              </div>
              {ques.questionList.length > 3 && (
                <button
                  className={Styles["view-all-button"]}
                  onClick={() => toggleViewAll(ques.key)}
                >
                  {isExpanded ? "View Less" : "View All"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const scrollContainerRef = useRef(null);
  const prevTabIdRef = useRef(tabId);

  useEffect(() => {
    if (prevTabIdRef.current !== tabId) {
      console.log(`Dataset switched from ${prevTabIdRef.current} to ${tabId}`);

      const currentKey = `answerTab${tabId}`;
      const analyzeKey = `analyzeTab${tabId}`;

      // Initialize empty arrays if this dataset hasn't been used yet
      setAnswers(prev => ({
        ...prev,
        [currentKey]: prev[currentKey] || []
      }));

      setAnalyzedata(prev => ({
        ...prev,
        [analyzeKey]: prev[analyzeKey] || []
      }));

      // Clear session-specific data for new dataset
      sessionStorage.removeItem(`chat_id_${tabId}`);
      sessionStorage.removeItem(`session_id_${tabId}`);

      // Reset UI
      setPromptText("");
      setLoading(false);
      setFirstRender(true);
      setSessionId(null);

      // Update ref
      prevTabIdRef.current = tabId;
    }
  }, [tabId, setAnswers, setAnalyzedata]);
  useEffect(() => {
    if (scrollContainerRef.current) {
      setTimeout(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTop =
            scrollContainerRef.current.scrollHeight;
        }
      }, 100);
    }
  }, [answers, loading, scrollContainerRef.current]);

  useEffect(() => {
    if (tabId) {
      sessionStorage.setItem("tabId", tabId);
    }
  }, [tabId]);

  const getFavoritesList = async ({ empId, setfavoriteList }) => {
    try {
      const favouriteRespo = await fetchApi(
        "POST",
        url.favorites.favorite_chat,
        false,
        { "username": empId }
      );

      if (Array.isArray(favouriteRespo)) {
        setfavoriteList(favouriteRespo);
      } else {
        setfavoriteList([]);
      }
    } catch (error) {
      console.error("Error fetching favorites:", error);
      setfavoriteList([]);
    }
  };

  useEffect(() => {
    getFavoritesList({ empId, setfavoriteList });
  }, [empId], [favoriteList], [currentPath], [favouriteStars]);

  useEffect(() => {
    setMinHeightForChartElements();
  }, [loading]);

  useEffect(() => {
    setAnswers((prev) => ({ ...prev }));
    setIsOpen(true);
    console.log("Prompt Tab Mounted or Path Changed");
    fetchRecentAndTrendingQueries({
      fetchApi,
      url,
      allPaths,
      currentPath,
      setRecentTrendingQueries,
    });

    setisRefreshed(false);
  }, [allPaths[currentPath]]);

  useEffect(() => {
    const currentTabAnswers = answers[`answerTab${tabId}`] || [];
    const matchedFavorites = {};

    currentTabAnswers.forEach((item, index) => {
      const key = item?.chat_history_id;

      if (item?.chat_history_id) {
        const isFavorite = favoriteList.some(
          (fav) =>
            Number(fav?.ChatHistory_id) === Number(item?.chat_history_id)
        );
        matchedFavorites[key] = isFavorite;
      } else {
        matchedFavorites[key] = false;
      }
    });

    setFavouriteStars(matchedFavorites);
  }, [answers, favoriteList, currentPath]);

  useEffect(() => {
    const answerLast = document.getElementById("lastAnswer");
    if (answerLast) {
      answerLast.scrollIntoView({ behavior: "smooth" });
    }
    const element = document.getElementById("loader");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  }, [loading, answers]);

  useEffect(() => {
    if (!firstRender) {
      fetchQueryResponse({
        question: hitQuestion.queryToHit,
        hitQuestion,
        promptText,
        currentTabAnswers,
        sessionStorage,
        allPaths,
        currentPath,
        setPromptText,
        setLoading,
        fetchApi,
        url,
        setAnswers,
        setAnalyzedata,
        actBody,
        moduleNames,
        setSessionId,
        setFetchLeftHistory,
        setLoaderState,
        NewChatId,
        setNewChatId,
        tabId,
      });
    }
  }, [hitQuestion.clicked]);

  const inputContainerRef = useRef(null);

  useClickOutsideHandler(
    inputContainerRef,
    recentTrendingQueries,
    setRecentTrendingQueries
  );

  useEffect(() => {
    if (loading) {
      const intervalId = displayMessages(
        allPaths,
        currentPath,
        LoaderMsg1,
        LoaderMsg2,
        LoaderMsg3,
        setCurrentMessage
      );
      return () => clearInterval(intervalId);
    }
  }, [loading, currentPath]);

  useEffect(() => {
    if (!loading) {
      setCurrentMessage("");
    }
  }, [loading]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollContainer = document.querySelector(`.${Styles["prompt-scroll-container"]}`);
      if (scrollContainer) {
        const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
        const isAtBottom = scrollTop + clientHeight >= scrollHeight - 50;
        const isAtTop = scrollTop < 50;
        if (isAtBottom) {
          setScrollPosition("bottom");
        } else if (isAtTop) {
          setScrollPosition("top");
        }
      }
    };

    const scrollContainer = document.querySelector(`.${Styles["prompt-scroll-container"]}`);
    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", handleScroll);
      return () => scrollContainer.removeEventListener("scroll", handleScroll);
    }
  }, [currentTabAnswers]);

  return (
    <div className={Styles["main-container"]}>
      <div
        key={`answerTab${allPaths[currentPath]}`}
        className={Styles["prompt-scroll-container"]}
        style={{
          height: showDashboard ? "calc(82vh - 38px)" : "auto",
          transition: "height 1s ease-in-out",
          maxHeight: "calc(82vh - 38px)",
        }}
      >
        <h1 className={Styles["Welcome-msg"]} id={"top-container"}>
          {" "}
          {`How can I help you, ${userFirstName}`}
        </h1>

        <Show when={currentTabAnswers.length === 0}>
          <div
            className="input-container"
            ref={inputContainerRef}
            id={Styles["top-input-container"]}
            style={{
              width: showDashboard ? "70.5vw" : "58.5vw",
              margin: "0 auto",
              position: "relative",
            }}
          >
            <Show when={recentTrendingQueries?.open && promptText?.length < 1}>
              <RecentTrending />
            </Show>

            <InputBoxComponent
              loading={loading}
              value={promptText}
              from={"PromptScreen"}
              onChange={setPromptText}
              centered={true}
              height={"7vh"}
              onSubmit={() => {
                submitQuery(promptText);
              }}
              onClear={() => handleClearChat(setAnswers, allPaths, currentPath, tabId)}
              hoverable={
                answers[`answerTab${allPaths[currentPath]}`]?.length === 0
              }
              onFocus={handleInputFocus}
            />
          </div>
        </Show>

        <DefaultPrompts
          showDashboard={showDashboard} handleSubmiQuery={submitQuery} loadingState={loading} refreshQueries={refreshQueries} defaultData={defaultData} setDefaultData={setDefaultData}
        />

        {currentTabAnswers.map((item, i) => {
          const lastAnswer = i === currentTabAnswers.length - 1;

          return (
            <div
              className={Styles["answer-container"]}
              key={`${i} ${currentPath} answerTab${allPaths[currentPath]} ${item?.question} ${currentTabAnswers.length}`}
              id={lastAnswer ? "last-answer" : ""}
            >
              <div
                style={{ position: "relative" }}
                className={Styles["question-container-main"]}
              >
                <div className={Styles["toolbar-container1"]}>
                  <Show
                    when={
                      item?.message ===
                      "Failed to Visualize, Please refer Analyse for the details." ||
                      item?.message ===
                      "Sorry, No data found for the requested query. Please try a different question."
                    }
                  >
                    <span
                      style={{
                        cursor: "pointer",
                        position: "relative",
                        marginRight: "-30px",
                      }}
                      onClick={() => submitQuery(item?.question)}
                    >
                      <span style={{ marginTop: "15px" }}>
                        <TbRefresh size={16} color="rgb(134 134 134)" />
                      </span>
                      <span className={Styles["tooltip"]}>Rehit</span>
                    </span>
                  </Show>

                  <CopyToClipboard
                    text={item?.question}
                    onCopy={() => handleCopy(setCopied, i, "question")}
                  >
                    <span style={{ position: "relative", cursor: "pointer" }}>
                      {copid.copiedIndex === i && copid.isQuestionClicked ? (
                        <MdOutlineCheck size={16} fill="#000" />
                      ) : (
                        <img
                          src={copyIcon}
                          alt="copy"
                          style={{
                            height: "15px",
                            cursor: "pointer",
                            marginTop: "15px",
                          }}
                        />
                      )}
                      <span className={Styles["tooltip"]}>Copy</span>
                    </span>
                  </CopyToClipboard>
                </div>

                <div
                  className={Styles["question-container"]}
                  id={lastAnswer ? "lastQ" : ""}
                >
                  {item?.question}
                </div>
              </div>

              <div className={Styles["insights-container"]}>
                {item?.insights &&
                  item?.visualization_type !== "descriptive" &&
                  item?.message !==
                  "Failed to Visualize, Please refer Analyse for the details." && (
                    <>
                      <p
                        className={Styles["insights-title"]}
                        style={{ cursor: "pointer" }}
                      >
                        <span>
                          <RiSparkling2Line size={16} style={{ marginRight: "8px" }} />
                        </span>
                      </p>

                      <p>{item?.response}</p>

                      <div
                        className={`${Styles["expandable-wrapper"]} ${expandedInsights[i] ? Styles["open"] : ""
                          }`}
                      >
                        <p>{item?.response}</p>
                      </div>
                    </>
                  )}
              </div>

              <Show when={item?.visualization_type === "simple bar chart"}>
                <div className={Styles["chartTitle"]}>
                </div>
                {/* {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.response}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.response}
                  </div>
                )} */}
                <div
                  style={{ width: "700px" }}
                  className={Styles["chart-border"]}
                >
                  <BarChart
                    chartQuestion={item?.question}
                    chartWidth={700}
                    columnWidth={"40%"}
                    bgWhite={true}
                    chartData={Array.isArray(item?.data) ? item.data : []}
                    chartName={item?.chart_description}
                    dataLabels={true}
                    legends={true}
                    showLabels={true}
                    zoomFeature={true}
                    download={true}
                  />
                </div>
              </Show>

              <Show when={item?.visualization_type === "comparison bar chart"}>
                <div className={Styles["chartTitle"]}>
                </div>
                {/* {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.response}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.response}
                  </div>
                )} */}
                <div
                  style={{ width: "700px" }}
                  className={Styles["chart-border"]}
                >
                  <BarChart
                    chartQuestion={item?.question}
                    chartWidth={700}
                    columnWidth={"40%"}
                    bgWhite={true}
                    chartData={Array.isArray(item?.data) ? item.data : []}
                    chartName={item?.chart_description}
                    dataLabels={true}
                    legends={true}
                    showLabels={true}
                    zoomFeature={true}
                    reduceMinHeight={true}
                    download={true}
                  />
                </div>
              </Show>

              <Show when={item?.visualization_type === "trend chart" && !item?.multiLine}>
                <div className={Styles["chartTitle"]}>
                </div>
                {/* {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.response}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.response}
                  </div>
                )} */}
                <div
                  style={{ width: "700px" }}
                  className={Styles["chart-border"]}
                >

                  <LineChart
                    chartQuestion={item?.question}
                    chartWidth={700}
                    bgWhite={true}
                    chartData={Array.isArray(item?.data) ? item.data : []}
                    chartName={item?.chart_description}
                    dataLabels={false}
                    legends={true}
                    showLabels={true}
                    zoomFeature={true}
                    reduceMinHeight={true}
                    download={true}
                  />
                </div>
              </Show>

              <Show when={item?.visualization_type === "pie chart"}>
                <div className={Styles["chartTitle"]}>
                </div>
                {/* {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.response}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.response}
                  </div>
                )} */}
                <div
                  style={{ width: "700px" }}
                  className={Styles["chart-border"]}
                >
                  <PieChart
                    chartQuestion={item?.question}
                    chartData={Array.isArray(item?.data) ? item.data : []}
                    bgWhite={true}
                    chartName={item?.chart_description}
                    dataLabels={true}
                    legends={true}
                    showLabels={true}
                    zoomFeature={true}
                    reduceMinHeight={true}
                    download={true}
                  />
                </div>
              </Show>


              <Show when={item?.visualization_type === "stacked bar chart"}>
                <div className={Styles["chartTitle"]}>
                </div>
                {/* {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.response}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.response}
                  </div>
                )} */}
                <div
                  style={{ width: "700px" }}
                  className={Styles["chart-border"]}
                >
                  <DoubleStackBar
                    chartQuestion={item?.question}
                    chartWidth={700}
                    columnWidth={"40%"}
                    bgWhite={true}
                    chartName={item?.chart_description}
                    chartData={transformStackedBarForComponent(Array.isArray(item?.data) ? item.data : [])}
                    content={item?.chart_description}
                    autoStart={lastAnswer}
                    dataLabels={true}
                    legends={true}
                    showLabels={true}
                    zoomFeature={true}
                    reduceMinHeight={true}
                    download={true}
                  />


                </div>
              </Show>

              <Show when={item?.visualization_type === "multi line trend chart"}>
                <div className={Styles["chartTitle"]}>
                </div>
                {/* {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.response}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.response}
                  </div>
                )} */}
                <div
                  style={{ width: "700px" }}
                  className={Styles["chart-border"]}
                >
                  <MultiLine
                    chartQuestion={item?.question}
                    chartWidth={700}
                    bgWhite={true}
                    chartData={Array.isArray(item?.data) ? item.data : []}
                    content={item?.chart_description}
                    autoStart={lastAnswer}
                    chartName={item?.chart_description}
                    dataLabels={false}
                    legends={true}
                    showLabels={true}
                    zoomFeature={true}
                    reduceMinHeight={true}
                    download={true}
                  />
                </div>
              </Show>

              <Show when={item?.visualization_type === "doughnut chart"}>
                <div className={Styles["chartTitle"]}>
                </div>
                {/* {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.response}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.response}
                  </div>
                )} */}
                <div
                  style={{ width: "550px" }}
                  className={Styles["chart-border"]}
                >
                  <DonutChart
                    chartQuestion={item?.question}
                    chartName={item?.chart_description}
                    chartHeight={300}
                    chartWidth={550}
                    bgWhite={true}
                    chartData={Array.isArray(item?.data) ? item.data : []}
                    content={item?.chart_description}
                    autoStart={lastAnswer}
                    dataLabels={true}
                    legends={true}
                    showLabels={true}
                    zoomFeature={true}
                    reduceMinHeight={true}
                    download={true}
                  />
                </div>
              </Show>

              <Show when={item?.visualization_type === "table"}>
                <div className={Styles["chartTitle"]}>
                </div>
                {/* {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.response}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.response}
                  </div>
                )} */}
                <TableChart
                  chartQuestion={item?.question}
                  chartName={item?.chart_description}
                  chartData={Array.isArray(item?.data) ? item.data : []}
                  chartDescription={item?.chart_description}
                  dataDescription={item?.data_description}
                  downloadOption={true}
                />
              </Show>

              <Show when={item?.visualization_type === "descriptive"}>
                {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.response}
                    autoStart={lastAnswer}
                    showIcon={true}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.response}
                  </div>
                )}
              </Show>

              <Show when={item?.visualization_type === "error"}>
                <div className={Styles["chartDescription"]} style={{ color: "#d32f2f" }}>
                  <span style={{ marginRight: "8px" }}>
                    <RiSparkling2Line size={16} style={{ display: "inline" }} />
                  </span>
                  {item?.message}
                </div>
              </Show>

              <Show when={item?.visualization_type === "No Visualization"}>
                <div className={Styles["chartDescription"]}>
                  <span style={{ marginRight: "8px" }}>
                    <RiSparkling2Line size={16} style={{ display: "inline" }} />
                  </span>
                  {item?.message}
                </div>
              </Show>

              <div
                className={`${Styles["toolbar-container"]} ${loading && lastAnswer ? Styles["toolbarHidden"] : ""
                  }`}
                style={{
                  display: loading && lastAnswer ? "none" : "flex"
                }}
              >
                <button
                  title='Favorite'
                  className={Styles['favourite-btn']}
                  onClick={() => {
                    const itemId = item?.chat_history_id ?? `temp_${currentTabAnswers.indexOf(item)}`;
                    handleClickFavourite({
                      item: { ...item, chat_history_id: itemId },
                      fetchApi,
                      url,
                      setIsLoading,
                      setFavouriteStars,
                      onSuccess: () => setRefreshQueries((prev) => !prev),
                      defaultData,
                      setDefaultData
                    })
                  }}
                >
                  {favouriteStars[item?.chat_history_id] ? (
                    <img src={fillStar} alt="star" style={{ height: "14px", cursor: "pointer" }} />
                  ) : (
                    <img src={starIcon} alt="star" style={{ height: "14px", cursor: "pointer" }} />
                  )}
                </button>

                <CopyToClipboard
                  text={`
      ${item?.insights?.map((insight, index) => (
                    `${insight}${index < item?.insights?.length - 1 ? '\n' : ''}`
                  )).join('')}\n${item?.expandable_insights?.map((expandableInsight, index) => (
                    `${expandableInsight}${index < item?.expandable_insights?.length - 1 ? '\n' : ''}`
                  )).join('')}
    `}
                  onCopy={() => handleCopy(setCopied, i, 'response')}
                >
                  {copid.copiedIndex == i && copid.isClicked ? (
                    <MdOutlineCheck size={14} fill='#000' className={Styles['response-icon']} style={{ padding: '0px' }} />
                  ) : (
                    <img
                      title='Copy'
                      alt='copy'
                      src={copyIcon}
                      style={{ cursor: 'pointer', height: '15px' }}
                    />
                  )}
                </CopyToClipboard>

                <img
                  src={refreshIcon}
                  alt='refresh'
                  style={{ height: "14px", cursor: 'pointer' }}
                  title='Retry Question'
                  onClick={() => submitQuery(item?.question)}
                />
              </div>
            </div>
          );
        })}

        {currentTabAnswers.length <= 1 && (
          <div ref={scrollContainerRef} className={Styles.loader} id="loader">
            <img
              style={{
                display:
                  currentTabAnswers.length == 0 ||
                    (currentTabAnswers.length <= 1 && !loading)
                    ? "none"
                    : "block",
                width: "80px",
                zIndex: "11111",
              }}
              src={answerLoader}
              alt="Loading"
            />
            <div className={Styles.messageWrapper}>
              <p
                data-testid="current-message"
                className={`${Styles.animatedMessage} ${Styles.animate}`}
                key={currentMessage}
              >
                {currentMessage}
              </p>
            </div>
          </div>
        )}

        {currentTabAnswers.length > 1 && loading && (
          <div ref={scrollContainerRef} className={Styles.loader} id="loader">
            <img style={style} src={answerLoader} alt="Loading" />
            <div className={Styles.messageWrapper}>
              <p
                data-testid="current-message"
                className={`${Styles.animatedMessage} ${Styles.animate}`}
                key={currentMessage}
              >
                {currentMessage}
              </p>
            </div>
          </div>
        )}
      </div>

      <Show when={currentTabAnswers.length !== 0}>
        <div
          className="input-container"
          ref={inputContainerRef}
          style={{
            width: !currentTabAnswers.length ? "57.5vw" : "70.5vw",
            margin: "0 auto",
            position: "relative",
          }}
        >
          <InputBoxComponent
            loading={loading}
            value={promptText}
            from={"PromptScreen"}
            onChange={setPromptText}
            centered={true}
            height={"7vh"}
            onSubmit={() => {
              submitQuery(promptText);
              setRecentTrendingQueries((prevState) => ({
                ...prevState,
                open: false,
              }));
            }}
            onClear={() => handleClearChat(setAnswers, allPaths, currentPath, tabId)}
            hoverable={
              answers[`answerTab${allPaths[currentPath]}`]?.length === 0
            }
            onFocus={handleInputFocus}
            ansLength={currentTabAnswers.length}
          />
          <button
            data-testid="scroll_btn"
            className={Styles["scroll-button-container"]}
            onClick={() => {
              if (scrollPosition === "top") {
                handleScrollBtn("bottom", scrollPosition, setScrollPosition);
              } else {
                handleScrollBtn("top", scrollPosition, setScrollPosition);
              }
            }}
          >
            {scrollPosition === "top" ? (
              <MdKeyboardDoubleArrowDown
                fill="rgba(104, 35, 251, 1)"
                size={17}
              />
            ) : (
              <MdKeyboardDoubleArrowUp fill="rgba(104, 35, 251, 1)" size={17} />
            )}
            <p className={Styles["scroll-hover-title"]}>
              {scrollPosition === "top" ? "Scroll Down" : "Scroll Up"}
            </p>
          </button>
        </div>
      </Show>
      <Loader loading={isLoading}/>
    </div>
  );
};

export default PromptTab;