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
    const userId = sessionStorage.getItem("userId");
    const tabId = sessionStorage.getItem("tabId");

    const [recentQuestionsResponse, trendingQuestionsResponse] =
      await Promise.all([
        fetchApi("POST", url.queries.getRecentQuestions, token, {
          tab_id: allPaths[currentPath],
          emp_id: userId,
        }),
        fetchApi(
          "GET",
          url.queries.getTrendingQuestions.replace("tab_id", tabId),
          token
        ),
      ]);

    const recentQuestions = recentQuestionsResponse;
    const trendingQuestions =
      trendingQuestionsResponse?.trending_question_clusters?.reduce(
        (store, item) => {
          store.push({ chat_question: item?.cluster_name });
          return store;
        },
        []
      );

    if (recentQuestions?.success) {
      setRecentTrendingQueries((prevState) => ({
        ...prevState,
        recent: recentQuestions?.data,
        trending: trendingQuestions,
      }));
    }
  } catch (error) {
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
    debugger
    console.log("ChatHistory_id->", item)
    const token = sessionStorage.getItem("token");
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
    // const key = `answerTab${allPaths[currentPath]}`;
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

//   const name = sessionStorage.getItem("userName")
//   const bodyToSend = {
//     question: hitQuestion?.queryToHit || promptText,
//     username: name,
//     session_id: null
//     };

//   setPromptText("");
//   setLoading(true);
//   const tabId2 = sessionStorage.getItem("tabId")

//   try {
//     const response = await fetchApi(
//       "POST",
//       url.prompt.hitQuery.replace("id", tabId),
//       false,
//       bodyToSend
//     );

//     // Normalize response to support multiple API shapes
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
//     const visualization_status = raw.visualization_status ?? null

//     // Handle response text - can be array or string
//     let responseText = [];
//     if (raw.responseText && Array.isArray(raw.responseText)) {
//       responseText = raw.responseText;
//     } else if (raw.response_text && Array.isArray(raw.response_text)) {
//       responseText = raw.response_text;
//     } else if (raw.response) {
//       // If response is a string, create an array with chart_description
//       responseText = [
//         {
//           chart_description:
//             typeof raw.response === "string" ? raw.response : "",
//           data_preview: raw.data_preview ?? raw.dataPreview ?? [],
//         },
//       ];
//     }

//     // Extract data from multiple possible locations
//     const answer = raw.answer ?? raw.data_preview ?? raw.dataPreview ?? null;

//     // Get first response object safely
//     const firstResp = responseText.length > 0 ? responseText[0] : {};

//     // Set new chat ID
//     setNewChatId(new_chat_id);
//     if (new_chat_id) sessionStorage.setItem(chatIdKey, new_chat_id);

//     // Check if we have valid data to display
//     const hasValidData =
//       Success && (responseText.length > 0 || answer || raw.data_preview);

//     if (hasValidData) {
//       // Extract and define all needed variables BEFORE using them
//       const chart_description =
//         firstResp.chart_description ??
//         firstResp.description ??
//         firstResp.title ??
//         "";
//       const data_description =
//         firstResp.data_description ??
//         firstResp.dataDescription ??
//         firstResp.description ??
//         "";

//       // Prepare raw data from possible fields
//       const rawData =
//         firstResp.data ??
//         firstResp.data_preview ??
//         answer ??
//         raw.data_preview ??
//         [];

//       // Normalize data rows so chart code doesn't call string methods on undefined/null
//       const normalizeData = (arr) => {
//         if (!Array.isArray(arr)) return [];
//         return arr.map((row) => {
//           // If row is null/primitive, wrap into an object
//           if (row == null) return { value: "" };
//           if (typeof row !== "object") return { value: row };

//           // If row is an array (CSV-like), convert to object with colN keys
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
//             return "trend chart";
//           case "multi_line":
//             return "trend chart";
//           case "pie":
//             return "pie chart";
//           case "stacked_bar":
//             return "stacked_bar";
//           case "doughnut":
//             return "doughnut chart";
//           case "table":
//             return "table";
//           default:
//             return "descriptive";
//         }
//       };

//       // Safe visualization type mapping
//       let visualizationType = "descriptive";
//       try {
//         visualizationType = mapVizType(
//           visualization?.type ?? firstResp.visualization_type ?? firstResp.type
//         );
//       } catch (error) {
//         console.warn("Error mapping visualization type:", error);
//         visualizationType =
//           Array.isArray(data) && data.length ? "table" : "descriptive";
//       }

//       setAnswers((prevAnswers) => {
//         const key = `answerTab${1}`;
//         const prevData = { ...prevAnswers };

//         const newItem = {
//           question: responseQuestion,
//           multiLine: firstResp.multiLine === "Yes" || false,
//           chart_description:
//             chart_description ||
//             (typeof raw.response === "string" ? raw.response : ""),
//           answer: data,
//           returned_query,
//           visualization_type: visualizationType,
//           insights: firstResp.insights ?? raw.insights ?? [],
//           expandable_insights:
//             firstResp.expandable_insights ?? raw.expandable_insights ?? [],
//           insight_title: firstResp.insight_title ?? raw.insight_title ?? "",
//           data: data,
//           data_description:
//             data_description ||
//             chart_description ||
//             (typeof raw.response === "string" ? raw.response : ""),
//           chat_history_id,
//           visualization_status: firstResp.visualization_status
//         };

//         if (!prevData[key]) prevData[key] = [];
//         // Ensure we're updating the correct index
//         const lastIndex = prevData[key].length - 1;
//         if (lastIndex >= 0) {
//           prevData[key][lastIndex] = newItem;
//         } else {
//           prevData[key].push(newItem);
//         }
//         return prevData;
//       });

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
//             },
//           ],
//         };
//       });

//       setLoading(false);
//       setLoaderState(false);
//     } else if (!Success && responseText.length > 0 && firstResp.message) {
//       // Handle error response with message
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
//       // No valid data found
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
  const sessionIdKey = `session_id_${tabId}`; // NEW: Session ID storage key

  const name = sessionStorage.getItem("userName");

  // NEW: Determine session_id based on conversation state
  let currentSessionId = null;
  const storedSessionId = sessionStorage.getItem(sessionIdKey);

  // If this is not the first question in the conversation, use the stored session_id
  if (storedSessionId) {
    currentSessionId = storedSessionId;
  }

  const bodyToSend = {
    question: hitQuestion?.queryToHit || promptText,
    username: name,
    session_id: currentSessionId, // null for first question, new_chat_id for subsequent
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

    // Normalize response to support multiple API shapes
    const raw = response || {};
    const Success = raw.Success ?? raw.success ?? false;
    const responseQuestion =
      raw.question ?? raw.Question ?? bodyToSend.question;
    const new_chat_id = raw.new_chat_id ?? raw.newChatId ?? null;
    const chat_history_id = raw.chat_history_id ?? raw.ChatHistory_id ?? null;
    const returned_query =
      raw.returned_query ?? raw.sql_query ?? raw.returnedQuery ?? "";
    const query_status = raw.query_status ?? raw.queryStatus ?? null;
    const visualization = raw.visualization ?? null;
    const visualization_status = raw.visualization_status ?? null;

    // Handle response text - can be array or string
    let responseText = [];
    if (raw.responseText && Array.isArray(raw.responseText)) {
      responseText = raw.responseText;
    } else if (raw.response_text && Array.isArray(raw.response_text)) {
      responseText = raw.response_text;
    } else if (raw.response) {
      responseText = [
        {
          chart_description:
            typeof raw.response === "string" ? raw.response : "",
          data_preview: raw.data_preview ?? raw.dataPreview ?? [],
        },
      ];
    }

    // Extract data from multiple possible locations
    const answer = raw.answer ?? raw.data_preview ?? raw.dataPreview ?? null;

    // Get first response object safely
    const firstResp = responseText.length > 0 ? responseText[0] : {};

    // NEW: Store the new_chat_id as session_id for the next request
    if (new_chat_id) {
      sessionStorage.setItem(sessionIdKey, new_chat_id);
      setSessionId(new_chat_id); // Update state if needed
    }

    // Set new chat ID (keep existing logic)
    setNewChatId(new_chat_id);
    if (new_chat_id) sessionStorage.setItem(chatIdKey, new_chat_id);

    // Check if we have valid data to display
    const hasValidData =
      Success && (responseText.length > 0 || answer || raw.data_preview);

    if (hasValidData) {
      // Extract and define all needed variables BEFORE using them
      const chart_description =
        firstResp.chart_description ??
        firstResp.description ??
        firstResp.title ??
        "";
      const data_description =
        firstResp.data_description ??
        firstResp.dataDescription ??
        firstResp.description ??
        "";

      // Prepare raw data from possible fields
      const rawData =
        firstResp.data ??
        firstResp.data_preview ??
        answer ??
        raw.data_preview ??
        [];

      // Normalize data rows
      const normalizeData = (arr) => {
        if (!Array.isArray(arr)) return [];
        return arr.map((row) => {
          if (row == null) return { value: "" };
          if (typeof row !== "object") return { value: row };

          if (Array.isArray(row)) {
            const obj = {};
            row.forEach((cell, idx) => {
              if (cell === null || cell === undefined) obj[`col${idx}`] = "";
              else if (typeof cell === "string") obj[`col${idx}`] = cell;
              else if (typeof cell === "number" || typeof cell === "boolean")
                obj[`col${idx}`] = cell;
              else obj[`col${idx}`] = JSON.stringify(cell);
            });
            return obj;
          }

          const newRow = {};
          Object.keys(row).forEach((k) => {
            const v = row[k];
            if (v === null || v === undefined) newRow[k] = "";
            else if (typeof v === "string") newRow[k] = v;
            else if (typeof v === "number" || typeof v === "boolean")
              newRow[k] = v;
            else {
              try {
                newRow[k] = JSON.stringify(v);
              } catch (e) {
                newRow[k] = String(v);
              }
            }
          });
          return newRow;
        });
      };

      const data = normalizeData(rawData);

      const mapVizType = (type) => {
        if (!type)
          return Array.isArray(data) && data.length ? "table" : "descriptive";
        const normalizedType =
          typeof type === "string" ? type.toLowerCase() : "";
        switch (normalizedType) {
          case "comparison_bar":
            return "comparison bar chart";
          case "bar":
            return "simple bar chart";
          case "trend":
            return "trend chart";
          case "multi_line":
            return "trend chart";
          case "pie":
            return "pie chart";
          case "stacked_bar":
            return "stacked_bar";
          case "doughnut":
            return "doughnut chart";
          case "table":
            return "table";
          default:
            return "descriptive";
        }
      };

      // Safe visualization type mapping
      let visualizationType = "descriptive";
      try {
        visualizationType = mapVizType(
          visualization?.type ?? firstResp.visualization_type ?? firstResp.type
        );
      } catch (error) {
        console.warn("Error mapping visualization type:", error);
        visualizationType =
          Array.isArray(data) && data.length ? "table" : "descriptive";
      }

      setAnswers((prevAnswers) => {
        const key = `answerTab${1}`;
        const prevData = { ...prevAnswers };

        const newItem = {
          question: responseQuestion,
          multiLine: firstResp.multiLine === "Yes" || false,
          chart_description:
            chart_description ||
            (typeof raw.response === "string" ? raw.response : ""),
          answer: data,
          returned_query,
          visualization_type: visualizationType,
          insights: firstResp.insights ?? raw.insights ?? [],
          expandable_insights:
            firstResp.expandable_insights ?? raw.expandable_insights ?? [],
          insight_title: firstResp.insight_title ?? raw.insight_title ?? "",
          data: data,
          data_description:
            data_description ||
            chart_description ||
            (typeof raw.response === "string" ? raw.response : ""),
          chat_history_id,
          visualization_status: firstResp.visualization_status,
        };

        if (!prevData[key]) prevData[key] = [];
        const lastIndex = prevData[key].length - 1;
        if (lastIndex >= 0) {
          prevData[key][lastIndex] = newItem;
        } else {
          prevData[key].push(newItem);
        }
        return prevData;
      });

      setAnalyzedata((prevData) => {
        const key = `analyzeTab${1}`;
        return {
          ...prevData,
          [key]: [
            ...(prevData[key] || []),
            {
              responseJson: answer,
              queryText: returned_query,
              question: responseQuestion,
              responseText:
                chart_description ||
                (typeof raw.response === "string" ? raw.response : ""),
              query_status,
              visualization: visualization_status,
            },
          ],
        };
      });

      setLoading(false);
      setLoaderState(false);
    } else if (!Success && responseText.length > 0 && firstResp.message) {
      setAnswers((prevAnswers) => {
        const key = `answerTab${1}`;
        const prevData = { ...prevAnswers };
        const lastIndex = prevData[key]?.length - 1;

        if (lastIndex >= 0 && prevData[key]) {
          prevData[key][lastIndex] = {
            visualization_type:
              firstResp.visualization_type ?? "No Visualization",
            message: firstResp.message,
            question: responseQuestion,
            insights: [],
            expandable_insights: [],
            chat_history_id,
          };
        }
        return prevData;
      });

      setLoading(false);
      setLoaderState(false);
    } else {
      setAnswers((prevAnswers) => {
        const key = `answerTab${1}`;
        const prevData = { ...prevAnswers };
        const lastIndex = prevData[key]?.length - 1;

        if (lastIndex >= 0 && prevData[key]) {
          prevData[key][lastIndex] = {
            visualization_type: "No Visualization",
            message:
              "Sorry, No data found for the requested query. Please try a different question.",
            question: responseQuestion,
          };
        }
        return prevData;
      });

      setLoading(false);
      setLoaderState(false);
    }
  } catch (error) {
    console.error("Error in fetchQueryResponse:", error);

    setAnswers((prevAnswers) => {
      const key = `answerTab${1}`;
      const prevData = { ...prevAnswers };
      const lastIndex = prevData[key]?.length - 1;

      if (lastIndex >= 0 && prevData[key]) {
        prevData[key][lastIndex] = {
          visualization_type: "No Visualization",
          message:
            "Sorry, No data found for the requested query. Please try a different question.",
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
  // NEW: Clear session IDs as well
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
  const [NewChatId, setNewChatId] = useState(null);
  const [isRefreshed, setisRefreshed] = useState(false);

  // ----------------------------------------------------------------Usable Constants----------------------------------------------------------------
  const currentPath = useLocation()?.pathname;
  const location = useLocation();

  const userName = sessionStorage.getItem("userName");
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

  const empId = sessionStorage.getItem("userId");
  const allPaths = {
    "/main/prompt/loan-performance": 1,
    // "/main/prompt/customer-service": 2,
    // "/main/prompt/bank-reconciliation": 3,
  };
  const moduleNames = {
    "/main/prompt/loan-performance": "Loan Performance",
  };

  const currentTabAnswers = answers[`answerTab${allPaths[currentPath]}`] || [];
  console.log("currentTabAnswers->", currentTabAnswers)

  const style = {
    width: "80px",
    zIndex: "11111",
  };

  const LoaderMsg1 = [
    "Your request is being received and queued for analysis...",
    "We’re analyzing the loan data to extract insights...",
    "Processing the loan information for visualization...",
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
        { "username": "PN1758" }
      );


      if (Array.isArray(favouriteRespo)) {
        // const tabId = parseInt(sessionStorage.getItem("tabId"), 10);
        // const filteredData = favouriteRespo.filter(item => item.tab_id === tabId);
        setfavoriteList(favouriteRespo);
        console.log("favouriteRespo filterData->", favouriteRespo);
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
  }, [currentPath]);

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

  // useEffect(() => {
  //   const currentTabAnswers =
  //     answers[`answerTab${allPaths[currentPath]}`] || [];

  //   const matchedFavorites = {};

  //   currentTabAnswers.forEach((item) => {
  //     if (item?.chat_history_id) {
  //       const isFavorite = favoriteList.some(
  //         (fav) =>
  //           Number(fav?.chat_history_id) === Number(item?.chat_history_id)
  //       );

  //       matchedFavorites[item.chat_history_id] = isFavorite;
  //     }
  //   });

  //   setFavouriteStars(matchedFavorites);
  // }, [answers, favoriteList, currentPath]);

  useEffect(() => {
    const currentTabAnswers = answers[`answerTab${allPaths[currentPath]}`] || [];

    const matchedFavorites = {};

    currentTabAnswers.forEach((item, index) => {
      // Use index as fallback key if chat_history_id is null
      const key = item?.chat_history_id ?? `temp_${index}`;

      if (item?.chat_history_id) {
        const isFavorite = favoriteList.some(
          (fav) =>
            Number(fav?.chat_history_id) === Number(item?.chat_history_id)
        );

        matchedFavorites[key] = isFavorite;
      } else {
        // For items without chat_history_id, default to false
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
          {`How can I help you, ${userName}`}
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
            />
          </div>
        </Show>

        {/* <DefaultPrompts
                    showDashboard={showDashboard} handleSubmiQuery={submitQuery} loadingState={loading} refreshQueries={refreshQueries}
                /> */}

        {currentTabAnswers.map((item, i) => {
          const lastAnswer = i === currentTabAnswers.length - 1;

          console.log("item->", item, favouriteStars)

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

              <Show when={item?.visualization_type === "Stacked bar chart" || item?.visualization_type === "stacked_bar"}>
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
                  {item?.chart_description}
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
              {/* <Show
                when={
                 
                }
              > */}
              {/* Toolbar - Only show AFTER answer is received */}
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
                  onClick={() =>
                    handleClickFavourite({
                      item,
                      fetchApi,
                      url,
                      setIsLoading,
                      setFavouriteStars,
                      onSuccess: () => setRefreshQueries((prev) => !prev)
                    })
                  }
                >


                  {console.log("favouriteStars->", favouriteStars)}
                  {favouriteStars[item?.chat_history_id ?? `temp_${currentTabAnswers.indexOf(item)}`] ? (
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

              {/* <div
                  className={Styles["toolbar-container"]}
                  id={lastAnswer ? "last-answer" : ""}
                >
                  <button
                    title="Favorite"
                    className={Styles["favourite-btn"]}
                    onClick={() =>
                      handleClickFavourite({
                        item,
                        fetchApi,
                        url,
                        setIsLoading,
                        setFavouriteStars,
                        onSuccess: () => setRefreshQueries((prev) => !prev),
                      })
                    }
                  >
                    {console.log("favouriteStars->", favouriteStars)}
                    {favouriteStars[item?.chat_history_id] ? (
                      <img
                        src={fillStar}
                        alt="star"
                        style={{ height: "14px", cursor: "pointer" }}
                      />
                    ) : (
                      <img
                        src={starIcon}
                        alt="star"
                        style={{ height: "14px", cursor: "pointer" }}
                      />
                    )}
                    <span
                      style={{ marginLeft: "10px" }}
                      className={Styles["tooltip"]}
                    >
                      Favorite
                    </span>
                  </button>

                 
                  <CopyToClipboard
                    text={`${item?.insight_title}  :\n${item?.insights}\n${item?.expandable_insights}`}
                    onCopy={() => handleCopy(setCopied, i, "response")}
                  >
                    <span style={{ position: "relative", cursor: "pointer" }}>
                      {copid.copiedIndex === i && copid.isClicked ? (
                        <MdOutlineCheck
                          size={14}
                          fill="#000"
                          className={Styles["response-icon"]}
                        />
                      ) : (
                        <img
                          title="Copy"
                          alt="copy"
                          src={copyIcon}
                          text={item?.question}
                          onCopy={() => handleCopy(setCopied, i, "response")}
                          style={{
                            cursor: "pointer",
                            color: copid.isClicked && "#000",
                            height: "15px",
                          }}
                        />
                      )}
                      <span className={Styles["tooltip"]}>Copy</span>
                    </span>
                  </CopyToClipboard>

                  <span
                    style={{
                      cursor: "pointer",
                      position: "relative",
                      marginRight: "-30px",
                    }}
                    onClick={() => submitQuery(item?.question)}
                  >
                    <TbRefresh size={16} color="rgb(134 134 134)" />
                    <span className={Styles["tooltip"]}>Rehit</span>
                  </span>
                </div> */}
              {/* </Show> */}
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
