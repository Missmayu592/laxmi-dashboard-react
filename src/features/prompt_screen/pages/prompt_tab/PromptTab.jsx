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
 
    // Use Promise.allSettled to prevent one failure from crashing both
    const [recentResult, trendingResult] = await Promise.allSettled([
      fetchApi("POST", url.queries.getRecentQuestions, false, {
        "dataset_id": tabId,
        "username": userId
      }),
      fetchApi(
        "GET",
        url.queries.getTrendingQuestions.replace("tab_id", tabId),
        false
      ),
    ]);
 
    let recentQuestions = null;
    let trendingQuestions = [];
 
    // Check the recent questions call
    if (recentResult.status === 'fulfilled') {
      recentQuestions = recentResult.value;
    } else {
      // This will log the actual error, e.g., the "Unexpected token '<'"
      console.error("Failed to fetch RECENT questions:", recentResult.reason);
    }
 
    // Check the trending questions call
    if (trendingResult.status === 'fulfilled') {
      trendingQuestions =
        trendingResult.value?.trending_question_clusters?.reduce(
          (store, item) => {
            store.push({ chat_question: item?.cluster_name });
            return store;
          },
          []
        ) || []; // Add || [] as a fallback
    } else {
      console.error("Failed to fetch TRENDING questions:", trendingResult.reason);
    }
 
    // Now, only update state if the recent questions call was ACTUALLY successful
    if (recentQuestions?.success) {
      setRecentTrendingQueries((prevState) => ({
        ...prevState,
        recent: recentQuestions?.data,
        trending: trendingQuestions,
      }));
    } else {
      // This handles the case where the API call worked but reported success: false
      // or where the API call failed entirely (recentQuestions is null)
      console.warn("Recent questions not updated. Success flag was false or API call failed.");
      // You might still want to update trending questions even if recent failed
      setRecentTrendingQueries((prevState) => ({
        ...prevState,
        recent: prevState.recent || [], // Keep old recent data or set to empty
        trending: trendingQuestions,
      }));
    }
 
  } catch (error) {
    // This catch block will likely not be hit anymore for API errors,
    // but it's good to keep for other unexpected errors.
    console.log("General error in fetchRecentAndTrendingQueries:", error);
 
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

export const handleClickFavourite = async ({
  item,
  fetchApi,
  url,
  setIsLoading,
  setFavouriteStars,
  onSuccess,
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
  setLoaderState
) => {
  setAnswers((prevAnswers) => {

    const key = `answerTab${1}`;
    return {
      ...prevAnswers,
      [key]: [
        ...(prevAnswers[key] || []), // Ensure it doesn't break if undefined
        {
          question: question ?? promptText,
        },
      ],
    };
  });

  // setLoaderState(true);
  setHitQuestion((prevQuestion) => ({
    ...prevQuestion,
    queryToHit: question || "",
    clicked: !prevQuestion.clicked,
  }));

  if (firstRender) {
    setFirstRender(false);
  }
};

export const handleClearChat = (setAnswers, allPaths, currentPath) => {
  setAnswers((prevAnswers) => {
    const key = `answerTab${1}`;
    return {
      ...prevAnswers,
      [key]: [],
    };
  });
};

// export const fetchQueryResponse = async ({
//   question,
//   hitQuestion,
//   promptText,
//   currentTabAnswers,
//   sessionStorage,
//   allPaths,
//   currentPath,
//   setPromptText,
//   setLoading,
//   fetchApi,
//   url,
//   setAnswers,
//   setAnalyzedata,
//   actBody,
//   moduleNames,
//   setSessionId,
//   setFetchLeftHistory,
//   setLoaderState,
//   NewChatId,
//   setNewChatId,
//   tabId,
// }) => {
//   const chatIdKey = `chat_id_${tabId}`;
//   const sessionIdKey = `session_id_${tabId}`;
//   const historyIdKey = `history_id_${tabId}`;

//   const name = sessionStorage.getItem("userName");

//   let currentSessionId = null;
//   const storedSessionId = sessionStorage.getItem(sessionIdKey);

//   if (storedSessionId) {
//     currentSessionId = storedSessionId;
//   }

//   const bodyToSend = {
//     question: hitQuestion?.queryToHit || promptText,
//     username: name,
//     session_id: currentSessionId,
//   };

//   setPromptText("");
//   setLoading(true);
//   const tabId2 = sessionStorage.getItem("tabId");

//   try {
//     const response = await fetchApi(
//       "POST",
//       url.prompt.hitQuery.replace("id", tabId),
//       false,
//       bodyToSend
//     );

//     const raw = response || {};
//     const Success = raw.Success ?? raw.success ?? false;
//     const responseQuestion =
//       raw.question ?? raw.Question ?? bodyToSend.question;
//     const new_chat_id = raw.new_chat_id ?? raw.newChatId ?? null;
//     const chat_history_id = raw.chat_history_id ?? raw.ChatHistory_id ?? null;
//     const returned_query =
//       raw.returned_query ?? raw.sql_query ?? raw.returnedQuery ?? "";
//     const query_status = raw.query_status ?? raw.queryStatus ?? null;
//     const visualization = raw.visualization ?? null;
//     const visualization_status = raw.visualization_status ?? null;

//     let responseText = [];
//     if (raw.responseText && Array.isArray(raw.responseText)) {
//       responseText = raw.responseText;
//     } else if (raw.response_text && Array.isArray(raw.response_text)) {
//       responseText = raw.response_text;
//     } else if (raw.response) {
//       responseText = [
//         {
//           chart_description:
//             typeof raw.response === "string" ? raw.response : "",
//           data_preview: raw.data ?? raw.data ?? [],
//         },
//       ];
//     }

//     const answer = raw.visualization?.insights;
//     const firstResp = responseText.length > 0 ? responseText[0] : {};

//     // FIXED: Store both session ID and history ID
//     if (new_chat_id) {
//       sessionStorage.setItem(sessionIdKey, new_chat_id);
//       setSessionId(new_chat_id);
//     }

//     if (chat_history_id) {
//       sessionStorage.setItem(historyIdKey, chat_history_id);
//     }

//     setNewChatId(new_chat_id);
//     if (new_chat_id) sessionStorage.setItem(chatIdKey, new_chat_id);

//     const hasValidData =
//       Success &&
//       (responseText.length > 0 || answer || raw.data_preview || visualization);

//     if (hasValidData) {
//       // ✅ Extract visualization block safely (NEW FIX)
//       const viz = raw.visualization || {};

//       const visualizationType =
//         viz.visualization_type ||
//         viz.type ||
//         (visualization?.type ??
//           firstResp.visualization_type ??
//           firstResp.type) ||
//         "descriptive";

//       const chart_description =
//         viz.chart_description ||
//         firstResp.chart_description ||
//         firstResp.description ||
//         firstResp.title ||
//         "";

//       const data_description =
//         viz.data_description ||
//         firstResp.data_description ||
//         firstResp.dataDescription ||
//         firstResp.description ||
//         "";

//       const rawData =
//         viz.data ||
//         firstResp.data ||
//         firstResp.data_preview ||
//         answer ||
//         raw.data_preview ||
//         [];

//       const insights =
//         viz.insights || firstResp.insights || raw.insights || [];

//       const expandable_insights =
//         viz.expandable_insights ||
//         firstResp.expandable_insights ||
//         raw.expandable_insights ||
//         [];

//       // ✅ Normalize data
//       const normalizeData = (arr) => {
//         if (!Array.isArray(arr)) return [];
//         return arr.map((row) => {
//           if (row == null) return { value: "" };
//           if (typeof row !== "object") return { value: row };

//           if (Array.isArray(row)) {
//             const obj = {};
//             row.forEach((cell, idx) => {
//               if (cell === null || cell === undefined) obj[`col${idx}`] = "";
//               else if (typeof cell === "string") obj[`col${idx}`] = cell;
//               else if (typeof cell === "number" || typeof cell === "boolean")
//                 obj[`col${idx}`] = cell;
//               else obj[`col${idx}`] = JSON.stringify(cell);
//             });
//             return obj;
//           }

//           const newRow = {};
//           Object.keys(row).forEach((k) => {
//             const v = row[k];
//             if (v === null || v === undefined) newRow[k] = "";
//             else if (typeof v === "string") newRow[k] = v;
//             else if (typeof v === "number" || typeof v === "boolean")
//               newRow[k] = v;
//             else {
//               try {
//                 newRow[k] = JSON.stringify(v);
//               } catch (e) {
//                 newRow[k] = String(v);
//               }
//             }
//           });
//           return newRow;
//         });
//       };

//       const data = normalizeData(rawData);

//       // ✅ Map visualization types
//       const mapVizType = (type) => {
//         if (!type)
//           return Array.isArray(data) && data.length ? "table" : "descriptive";
//         const normalizedType =
//           typeof type === "string" ? type.toLowerCase() : "";
//         switch (normalizedType) {
//           case "comparison_bar":
//             return "comparison bar chart";
//           case "bar":
//             return "simple bar chart";
//           case "trend":
//           case "multi_line":
//             return "trend chart";
//           case "pie":
//             return "pie chart";
//           case "stacked_bar":
//             return "stacked_bar";
//           case "doughnut":
//             return "doughnut chart";
//           case "table":
//           case "table chart":
//             return "table";
//           default:
//             return "descriptive";
//         }
//       };

//       const finalVizType = mapVizType(visualizationType);

//       // ✅ Set structured answer
//       setAnswers((prevAnswers) => {
//         const key = `answerTab${1}`;
//         const prevData = { ...prevAnswers };

//         const newItem = {
//           question: responseQuestion,
//           multiLine: firstResp.multiLine === "Yes" || false,
//           chart_description,
//           answer: data,
//           returned_query,
//           visualization_type: finalVizType,
//           insights,
//           expandable_insights,
//           insight_title: viz.insight_title ?? "",
//           data,
//           data_description,
//           chat_history_id,
//           visualization_status:
//             viz.visualization_status ??
//             firstResp.visualization_status ??
//             visualization_status,
//         };

//         if (!prevData[key]) prevData[key] = [];
//         const lastIndex = prevData[key].length - 1;
//         if (lastIndex >= 0) {
//           prevData[key][lastIndex] = newItem;
//         } else {
//           prevData[key].push(newItem);
//         }
//         return prevData;
//       });

//       // ✅ Also update analyzed data
//       setAnalyzedata((prevData) => {
//         const key = `analyzeTab${1}`;
//         return {
//           ...prevData,
//           [key]: [
//             ...(prevData[key] || []),
//             {
//               responseJson: answer,
//               queryText: returned_query,
//               question: responseQuestion,
//               responseText:
//                 chart_description ||
//                 (typeof raw.response === "string" ? raw.response : ""),
//               query_status,
//               visualization: visualization_status,
//               chat_history_id,
//             },
//           ],
//         };
//       });

//       setLoading(false);
//       setLoaderState(false);
//     } else if (!Success && responseText.length > 0 && firstResp.message) {
//       setAnswers((prevAnswers) => {
//         const key = `answerTab${1}`;
//         const prevData = { ...prevAnswers };
//         const lastIndex = prevData[key]?.length - 1;

//         if (lastIndex >= 0 && prevData[key]) {
//           prevData[key][lastIndex] = {
//             visualization_type:
//               firstResp.visualization_type ?? "No Visualization",
//             message: firstResp.message,
//             question: responseQuestion,
//             insights: [],
//             expandable_insights: [],
//             chat_history_id,
//           };
//         }
//         return prevData;
//       });

//       setLoading(false);
//       setLoaderState(false);
//     } else {
//       setAnswers((prevAnswers) => {
//         const key = `answerTab${1}`;
//         const prevData = { ...prevAnswers };
//         const lastIndex = prevData[key]?.length - 1;

//         if (lastIndex >= 0 && prevData[key]) {
//           prevData[key][lastIndex] = {
//             visualization_type: "No Visualization",
//             message:
//               "Sorry, No data found for the requested query. Please try a different question.",
//             question: responseQuestion,
//             chat_history_id,
//           };
//         }
//         return prevData;
//       });

//       setLoading(false);
//       setLoaderState(false);
//     }
//   } catch (error) {
//     console.error("Error in fetchQueryResponse:", error);

//     setAnswers((prevAnswers) => {
//       const key = `answerTab${1}`;
//       const prevData = { ...prevAnswers };
//       const lastIndex = prevData[key]?.length - 1;

//       if (lastIndex >= 0 && prevData[key]) {
//         prevData[key][lastIndex] = {
//           visualization_type: "No Visualization",
//           message:
//             "Sorry, No data found for the requested query. Please try a different question.",
//           question: bodyToSend?.question,
//         };
//       }
//       return prevData;
//     });

//     setLoading(false);
//     setLoaderState(false);
//   }
// };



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
  const tabId2 = sessionStorage.getItem("tabId");

  try {
    const response = await fetchApi(
      "POST",
      url.prompt.hitQuery.replace("id", tabId),
      false,
      bodyToSend
    );

    const raw = response || {};
    const Success = raw.Success ?? raw.success ?? false;
    const responseQuestion =
      raw.question ?? raw.Question ?? bodyToSend.question;
    const new_chat_id = raw.new_chat_id ?? raw.newChatId ?? null;
    const chat_history_id = raw.chat_history_id ?? raw.ChatHistory_id ?? null;
    const returned_query =
      raw.returned_query ?? raw.sql_query ?? raw.returnedQuery ?? "";
    const query_status = raw.query_status ?? raw.queryStatus ?? null;

    // Handle the visualization data properly
    const visualization = raw.visualization ?? null;
    const visualization_status = raw.visualization_status ?? null;

    // Handle response text - prioritize the main response field
    let responseText = raw.response || raw.responseText || raw.response_text || "";

    // For your specific response structure, extract the main response
    const mainResponse = typeof responseText === 'string' ? responseText :
      Array.isArray(responseText) ? responseText[0] :
        raw.response || "";

    // Extract visualization data safely
    const viz = visualization || {};
    const visualizationType = viz.visualization_type || viz.type || "descriptive";
    const chart_description = viz.chart_description || raw.response || "";
    const data_description = viz.data_description || "";

    // Handle data array - this is crucial for your doughnut chart
    const rawData = Array.isArray(viz.data) ? viz.data :
      Array.isArray(raw.data) ? raw.data :
        [];

    const insights = Array.isArray(viz.insights) ? viz.insights :
      Array.isArray(raw.insights) ? raw.insights :
        [];

    const expandable_insights = Array.isArray(viz.expandable_insights) ?
      viz.expandable_insights :
      [];

    // Normalize data for charts
    const normalizeData = (arr) => {
      if (!Array.isArray(arr)) return [];
      return arr.map((item) => {
        if (item && typeof item === 'object') {
          // Handle your doughnut chart data structure
          return {
            name: item.Billing_Type || item.name || item.label || '',
            value: item.value || item.percentage || item.count || 0,
            unit: item.unit || '%',
            // Include all original properties
            ...item
          };
        }
        return item;
      });
    };

    const normalizedData = normalizeData(rawData);

    // Map visualization types
    const mapVizType = (type) => {
      if (!type) return "descriptive";
      const normalizedType = typeof type === 'string' ? type.toLowerCase() : '';
      switch (normalizedType) {
        case "doughnut chart":
        case "doughnut chart":
          return "doughnut chart";
        case "simple bar chart":
        case "simple bar chart":
          return "simple bar chart";
        case "comparison bar chart":
          return "comparison bar chart";
        case "trend chart":
        case "trend chart":
          return "trend chart";
        case "pie":
        case "pie chart":
          return "pie chart";
        case "stacked bar chart":
          return "stacked_bar";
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

    // Set structured answer
    setAnswers((prevAnswers) => {
      const key = `answerTab${1}`;
      const prevData = { ...prevAnswers };

      const newItem = {
        question: responseQuestion,
        chart_description: chart_description,
        data_description: data_description || mainResponse, // Use main response as data description
        answer: normalizedData,
        returned_query: returned_query,
        visualization_type: finalVizType,
        insights: insights,
        expandable_insights: expandable_insights,
        // insight_title: "Key Insights",
        data: normalizedData, // This is crucial for charts
        chat_history_id: chat_history_id,
        visualization_status: visualization_status,
        // Include the main response text
        message: mainResponse
      };

      if (!prevData[key]) prevData[key] = [];
      const lastIndex = prevData[key].length - 1;

      if (lastIndex >= 0 && prevData[key][lastIndex] && !prevData[key][lastIndex].visualization_type) {
        // Replace the placeholder with actual data
        prevData[key][lastIndex] = newItem;
      } else {
        prevData[key].push(newItem);
      }

      return prevData;
    });

    // Also update analyzed data
    setAnalyzedata((prevData) => {
      const key = `analyzeTab${1}`;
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

    setLoading(false);
    setLoaderState(false);

  } catch (error) {
    console.error("Error in fetchQueryResponse:", error);

    setAnswers((prevAnswers) => {
      const key = `answerTab${1}`;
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
    // Scroll to bottom
    targetElement = document.getElementById("last-answer");
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "end" });
      setScrollPosition("bottom");
    }
  } else if (direction === "top") {
    // Scroll to top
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
  // --------------------------------------------------------------States------------------------------------------------------------------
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
    // Toggle the specific insight by index
    setExpandedInsights((prevState) => ({
      ...prevState,
      [i]: !prevState[i], // Toggle the expanded state of the insight at index 'i'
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
  console.log("Recent and Trending Questions fetched successfully", recentTrendingQueries);
  const [NewChatId, setNewChatId] = useState(null);
  const [isRefreshed, setisRefreshed] = useState(false);

  // ----------------------------------------------------------------Usable Constants----------------------------------------------------------------
  const currentPath = useLocation()?.pathname;
  const location = useLocation();

  const userName = sessionStorage.getItem("userName");
  const userFirstName = sessionStorage.getItem("firstName");
  // Guard location.state which can be null when navigating directly or on page refresh
  const tabId = (parseInt(sessionStorage.getItem('tabId')))
  // const datasetName = location?.state?.datasetName ?? null;
  sessionStorage.setItem("user_name", userName);

  // Defer setting current tab until after mount to avoid calling context setter during render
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
    // "/main/prompt/customer-service": 2,
    // "/main/prompt/bank-reconciliation": 3,
  };
  const moduleNames = {
    "/main/prompt/loan-performance": "Loan Performance",
  };

  const currentTabAnswers = answers[`answerTab${allPaths[currentPath]}`] || [];

  const style = {
    width: "80px",
    zIndex: "11111",
  };

  const LoaderMsg1 = [
    "Your request is being received and queued for analysis...",
    "We’re analyzing the sale data to extract insights...",
    "Processing the sale information for visualization...",
    "Visualizations are being generated and will be displayed soon...",
  ];

  const LoaderMsg2 = [
    "Your request is being received and queued for analysis...",
    "We’re analyzing the customer service data to extract insights...",
    "Processing the customer service information for visualization...",
    "Visualizations are being generated and will be displayed soon...",
  ];

  const LoaderMsg3 = [
    "Your request is being received and queued for analysis...",
    "We’re analyzing the bank reconciliation data to extract insights...",
    "Processing the bank reconciliation information for visualization...",
    "Visualizations are being generated and will be displayed soon...",
  ];

  // ----------------------------------------------------------------FUNCTIONS--------------------------------------------------------------------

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
      setLoaderState
    );
  };

  const handleInputFocus = () => {
    setRecentTrendingQueries((prevState) => ({
      ...prevState,
      open: !prevState.open,
    }));
    setisRefreshed(true);
  };

  // ---------------------------------------------Recent and trending component --------------------------------------------------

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
            ? ques.questionList
            : ques.questionList.slice(0, 3);

          return (
            <div className={Styles["question-type-container"]} key={index}>
              {ques.questionList.length > 0 && (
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

  // -----------------------------------------------------------UseEffect's-------------------------------------------------------------

  const scrollContainerRef = useRef(null);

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
    fetchRecentAndTrendingQueries({
      fetchApi,
      url,
      allPaths,
      currentPath,
      setRecentTrendingQueries,
    });
    setisRefreshed(false);
  }, [allPaths[currentPath], isRefreshed]);


  useEffect(() => {
    const currentTabAnswers = answers[`answerTab${allPaths[currentPath]}`] || [];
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


  // -----------------------------------------------------------------------------JSX started-------------------------------------------------------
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
                setRecentTrendingQueries((prevState) => ({
                  ...prevState,
                  open: false,
                }));
              }}
              onClear={() => handleClearChat(setAnswers, allPaths, currentPath)}
              hoverable={
                answers[`answerTab${allPaths[currentPath]}`]?.length === 0
              }
              onFocus={handleInputFocus}
            />
          </div>
        </Show>

        <DefaultPrompts
          showDashboard={showDashboard} handleSubmiQuery={submitQuery} loadingState={loading} refreshQueries={refreshQueries}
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
                  {/* Refresh Icon with Tooltip */}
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

                  {/* Copy Icon with Tooltip */}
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
                        // onClick={() => setShowInsights(!showInsights)}
                        style={{ cursor: "pointer" }}
                      >
                        <span>
                          <RiSparkling2Line size={16} />
                          &nbsp;
                        </span>
                        <span style={{ fontWeight: "600" }}>
                          {" "}
                          {item?.insight_title || ""}{" "}
                        </span>
                        {/* <span style={{ marginLeft: "8px", marginTop: "5px" }}>
                                                    {!showInsights ? (
                                                        <img title="Expand" style={{ width: "13px" }} src={expand_open} alt="" />
                                                    ) : (
                                                        <img title="Expand" style={{ width: "13px" }} src={expand_close} alt="" />
                                                    )}
                                                </span> */}
                      </p>

                      {/* Remaining simple insights */}
                      {/* <ul>
                                                {item?.insights?.filter((_, i) => i !== 0).map((insight) => (
                                                    <li key={insight}>{insight}</li>
                                                ))}
                                            </ul> */}
                      <p>{item?.insights}</p>
                      {/* <span className={Styles['read_more']} onClick={() => setShowInsights(!showInsights)}>Read More</span> */}

                      {/* Expandable insights with smooth transition */}
                      <div
                        // className={`${Styles['expandable-wrapper']} ${showInsightsID == item?.item?.chat_history_id && showInsights ? Styles['open'] : ''}`}
                        className={`${Styles["expandable-wrapper"]} ${expandedInsights[i] ? Styles["open"] : ""
                          }`}
                      >
                        {/* <ul>
                                                    {item.expandable_insights?.map((insight) => (
                                                        <li key={insight}>{insight}</li>
                                                    ))}
                                                </ul> */}
                        <p>{item?.expandable_insights}</p>
                      </div>
                      {/* <div style={{ marginLeft: "-20px", marginBottom: "15px" }}>
                                                {!showInsights ? (
                                                    <span className={Styles['read_more']} onClick={() =>{ setShowInsights(!showInsights); setshowInsightsID(item?.chat_history_id)}}>Read More...</span>
                                                ) : (
                                                    <span className={Styles['read_more']} onClick={() =>{ setShowInsights(!showInsights);setshowInsightsID(item?.chat_history_id)}}>Read less...</span>
                                                )}
                                            </div> */}

                      {/* <div
                        style={{ marginLeft: "-20px", marginBottom: "15px" }}
                      >
                        {expandedInsights[i] ? (
                          <span
                            className={Styles["read_more"]}
                            onClick={() => toggleInsight(i)} // Toggle the insight
                          >
                            Read Less...
                          </span>
                        ) : (
                          <span
                            className={Styles["read_more"]}
                            onClick={() => toggleInsight(i)} // Toggle the insight
                          >
                            Read More...
                          </span>
                        )}
                      </div> */}
                    </>
                  )}
              </div>

              <Show when={item?.visualization_type === "simple bar chart"}>
                <div className={Styles["chartTitle"]}>
                  {/* {item?.chart_description} */}
                </div>
                {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.data_description}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.data_description}
                  </div>
                )}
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
                  {/* {item?.chart_description} */}
                </div>
                {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.data_description}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.data_description}
                  </div>
                )}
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
              <Show
                when={
                  item?.visualization_type === "trend chart" && !item?.multiLine
                }
              >
                <div className={Styles["chartTitle"]}>
                  {/* {item?.chart_description} */}
                </div>
                {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.data_description}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.data_description}
                  </div>
                )}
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
                  {/* {item?.chart_description} */}
                </div>
                {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.data_description}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.data_description}
                  </div>
                )}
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

              <Show when={item?.visualization_type === "stacked bar chart" || item?.visualization_type === "stacked bar chart"}>
                <div className={Styles["chartTitle"]}>
                  {/* {item?.chart_description} */}
                </div>
                {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.data_description}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.data_description}
                  </div>
                )}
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
              <Show
                when={
                  item?.visualization_type === "trend chart" && item?.multiLine
                }
              >
                <div className={Styles["chartTitle"]}>
                  {/* {item?.chart_description} */}
                </div>
                {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.data_description}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.data_description}
                  </div>
                )}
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
                  {/* {item?.chart_description} */}
                </div>
                {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.data_description}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.data_description}
                  </div>
                )}
                <div
                  style={{ width: "550px" }}
                  className={Styles["chart-border"]}
                >
                  <DonutChart
                    chartQuestion={item?.question}
                    chartName={item?.chart_description}
                    chartHeight={300}
                    chartWidth={450}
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
                  {/* {item?.chart_description} */}
                </div>
                {lastAnswer ? (
                  <Descriptive
                    fontWeight={"400"}
                    width={"80%"}
                    content={item?.data_description}
                    autoStart={lastAnswer}
                    id={lastAnswer ? "lastAnswer" : ""}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.data_description}
                  </div>
                )}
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
                    content={item?.data_description}
                    autoStart={lastAnswer}
                    showIcon={true}
                  />
                ) : (
                  <div className={Styles["chartDescription"]}>
                    {item?.data_description}
                  </div>
                )}
              </Show>
              <Show when={item?.visualization_type === "No Visualization"}>
                <div className={Styles["chartDescription"]}>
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
                      onSuccess: () => setRefreshQueries((prev) => !prev)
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
            // width: "57.5vw",
            margin: "0 auto",
            position: "relative",
          }}
        >
          {/* <Show when={recentTrendingQueries?.open && promptText?.length < 1}>
                        <RecentTrending />
                    </Show> */}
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
            onClear={() => handleClearChat(setAnswers, allPaths, currentPath)}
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
          <img src="" alt="" />
        </div>
      </Show>
    </div>
  );
};

export default PromptTab;
