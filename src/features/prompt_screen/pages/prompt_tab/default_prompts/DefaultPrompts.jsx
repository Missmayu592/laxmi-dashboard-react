import React, { useContext, useEffect, useState, useRef } from 'react';
import PieChart from '../../../../../shared/components/common_charts/pie_chart/PieChart';
import BarChart from '../../../../../shared/components/common_charts/bar_chart/BarChart';
import Styles from "../default_prompts/DefaultPrompts.module.css";
import LineChart from '../../../../../shared/components/common_charts/line_chart/LineChart';
import { fetchApi } from '../../../../../shared/services/http/HttpMethod';
import { url } from '../../../../../environments/api_urls';
import Show from '../../../../../shared/components/show/Show';
import DonutChart from '../../../../../shared/components/common_charts/donut_chart/DonutChart';
import Double_stack_bar from '../../../../../shared/components/common_charts/double_stack_bar/DoubleStackBar';
import DoubleStackBar from '../../../../../shared/components/common_charts/double_stack_bar/DoubleStackBar';
import MultiLine from '../../../../../shared/components/common_charts/line_chart/MultiLine';
import useTheme from '../../../../../shared/hooks/use_theme/useTheme';
import Loader from '../../../../../shared/components/loader/Loader';
import hoveredImage from '../../../../../assets/images/hovered_query_gif.gif';
import { useLocation, useNavigate } from 'react-router-dom';
import Lottie from 'lottie-react';
import { actBody } from '../../../../../shared/constants/activityBody';
import { contextData } from '../../../../../contexts/MainContext';
import moment from 'moment';
import { MdDelete } from "react-icons/md";
import { GrFormEdit, GrCheckmark, GrClose } from "react-icons/gr";
import Fail from '../../../../../shared/modals/fail/Fail';
import Success from '../../../../../shared/modals/success/Success';
import TableChart from '../../../../../shared/components/common_charts/table_chart/TableChart';


export const handleHitQuery = (question, handleSubmiQuery) => {
    handleSubmiQuery(question);
}
export const handleCloseAfterSuccess = (setOpenModal) => {
    setOpenModal({ success: false, message: "", fail: false });
};

export const fetchAllQuestions = async ({
    setLoading,
    setDefaultData,
    fetchApi,
    url,
    path,
    defaultData,
    actBody,
    moduleNames,
}) => {
    setLoading(true);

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
        setLoading(false);
    }
};

export const fetchDefaultData = async ({
    setLoading,
    setDefaultData,
    fetchApi,
    url,
    currentfileNo,
    path,
    defaultData,
    defaultStates,
    actBody,
    moduleNames,
}) => {
    setLoading(true);
    const token = sessionStorage.getItem('token');
    const currentTab = sessionStorage.getItem("tabId")
    try {
        const { response, success } = await fetchApi("GET", `${url.prompt.getDefaultCharts}${currentTab}`, token);

        if (success) {
            const barResponse = { ...response[0].responseText[0], question: response[0].question };
            const multibarResponse = { ...response[1].responseText[0], question: response[1].question };
            const lineResponse = { ...response[2].responseText[0], question: response[2].question };
            const donuteResponse = { ...response[3].responseText[0], question: response[3].question };
            const multiLine = { ...response[4].responseText[0], question: response[4].question };
            const multiStack = { ...response[5].responseText[0], question: response[5].question };

            setDefaultData({
                change: !defaultData?.change,
                bar: barResponse,
                multiBar: multibarResponse,
                line: lineResponse,
                multLine: multiLine,
                donut: donuteResponse,
                bubble: [],
                multiStack: multiStack,
            });
        } else {
            setDefaultData({ ...defaultStates, change: !defaultData?.change });
        }
    } catch (error) {
        setDefaultData({ ...defaultStates, change: !defaultData?.change });
    } finally {
        setLoading(false);
    }
};

// Chart assets configuration with CSS custom properties approach
// const DEFAULT_CHART_ASSETS = {
//     heights: {
//         stack: 210,
//         bar: 210,
//         donute: 200,
//         line: 205,
//         multiline: 205,
//         comparision: 205
//     },
//     widths: {
//         stack: 300,
//         bar: 300,
//         donute: 310,
//         line: 300,
//         multiline: 290,
//         comparision: 300
//     }
// };

export const transformChartData = (data, visualizationType) => {
    if (!data || data.length === 0) return data;

    const chartType = visualizationType?.toLowerCase();

    // Handle stacked bar chart specifically
    if (chartType === 'stacked bar chart' && Array.isArray(data)) {
        const firstItem = data[0];

        // Check if data is in the nested format (PrimaryCategory + Series)
        if (firstItem?.PrimaryCategory && firstItem?.Series) {
            const { PrimaryCategory, Series } = firstItem;

            // Transform to flat array format
            const transformedData = PrimaryCategory.map((category, index) => {
                const obj = { name: category };

                // Add each series data point
                Series.forEach(series => {
                    obj[series.name] = series.data[index];
                });

                return obj;
            });

            return transformedData;
        }
    }

    // Return data as-is for other chart types (line, bar, donut, pie, etc.)
    return data;
};

// Helper function to validate multiline data format
const isValidMultilineFormat = (data) => {
    return Array.isArray(data) &&
        data.length > 0 &&
        data[0]?.series_name &&
        Array.isArray(data[0]?.data);
};

const transformMultilineData = (rawData) => {
    if (!Array.isArray(rawData) || rawData.length === 0) return [];

    // Check if data is in series format (array of objects with series_name and data)
    if (isValidMultilineFormat(rawData)) {
        const monthMap = {};

        // Flatten the nested series structure
        rawData.forEach((series) => {
            const seriesName = series.series_name;

            if (Array.isArray(series.data)) {
                series.data.forEach((dataPoint) => {
                    // Get the month key - check both 'month' and 'Month' fields
                    let monthKey = dataPoint.month || dataPoint.Month;

                    if (!monthKey) return; // Skip if no month found

                    // Initialize month entry if not exists
                    if (!monthMap[monthKey]) {
                        monthMap[monthKey] = { month: monthKey };
                    }

                    // Find the value associated with this data point (excluding month field)
                    const keys = Object.keys(dataPoint);
                    keys.forEach(key => {
                        if (key.toLowerCase() !== 'month') {
                            const value = dataPoint[key];
                            // Only add if value is a number and not null/undefined
                            if (value !== null && value !== undefined && typeof value === 'number') {
                                monthMap[monthKey][seriesName] = value;
                            }
                        }
                    });
                });
            }
        });

        // Convert map to array and sort by month chronologically
        const result = Object.values(monthMap).sort((a, b) => {
            const monthA = a.month || '';
            const monthB = b.month || '';
            // Handle YYYY-MM format sorting
            return monthA.localeCompare(monthB);
        });

       
        return result;
    }

    // If data is already in flat format with month and series names as keys
    // (e.g., [{month: "2025-06", "2025-06": 698000, "2025-07": 0, ...}])
    // Return as-is
    return rawData;
};



const DefaultPrompts = ({ handleSubmiQuery, loadingState, currentPath, refreshQueries }) => {
    const { theme } = useTheme()
    const [loading, setLoading] = useState(false);
    const path = useLocation()?.pathname;
    const DashShow = useLocation()?.state

    const [openModal, setOpenModal] = useState({
        success: false,
        successBackToSamePage: false,
        fail: false,
        message: "",
        data: null,
    });
    const row1Ref = useRef(null);
    const row2Ref = useRef(null);
    const [row1Arrows, setRow1Arrows] = useState({ showLeft: false, showRight: false });
    const [row2Arrows, setRow2Arrows] = useState({ showLeft: false, showRight: false });

    const [editingStates, setEditingStates] = useState({});
    const [editedTexts, setEditedTexts] = useState({});
    const inputRefs = useRef({});
    const [currentPage, setCurrentPage] = useState(0);
    const queriesPerPage = 6;

    // Tooltip state for all cards - moved to component level
    const [tooltipState, setTooltipState] = useState({
        visible: false,
        questionId: null,
        x: 0,
        y: 0,
        text: ''
    });

    const cardRefsMap = useRef({});
    const containerRef = useRef(null);
    const [containerWidth, setContainerWidth] = useState(0);

    // Calculate chart dimensions based on container width using CSS-like calculations
    const calculateChartAssets = (width) => {
        // Using percentage-based calculations similar to CSS
        const scale = Math.min(width / 1920, 1); // Scale based on container width

        return {
            heights: {
                stack: Math.round(300 * scale),
                bar: Math.round(408 * scale),
                donute: Math.round(400 * scale),
                line: Math.round(400 * scale),
                multiline: Math.round(400 * scale),
                comparision: Math.round(300 * scale),
                // pie: Math.round(980 * scale)
            },
            widths: {
                stack: Math.round(500 * scale),
                bar: Math.round(500 * scale),
                donute: Math.round(480 * scale),
                line: Math.round(500 * scale),
                multiline: Math.round(500 * scale),
                comparision: Math.round(500 * scale),
                pie: Math.round(550 * scale)
            }
        };
    };

    // Use container width instead of window width for true responsiveness
    const chartAssets = calculateChartAssets(containerWidth || 1920);

    // ResizeObserver to track container width changes
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
                const width = entry.contentRect.width;
                setContainerWidth(width);
            }
        });

        resizeObserver.observe(container);

        // Initial width
        setContainerWidth(container.offsetWidth);

        return () => resizeObserver.disconnect();
    }, []);

    const handleInsights = (chartType, chartData) => {

    };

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

    const defaultStates = {
        line: { data: [] },
        donut: { data: [] },
        multiBar: { data: [] },
        multLine: { data: [] },
        multiStack: { data: [] },
        bubble: { data: [] },
        bar: { data: [] },
        queries: []
    }

    const currentfileNo = {
        "/main/prompt/loan-performance": '1',
        "/main/prompt/customer-service": '2',
        "/main/prompt/bank-reconciliation": '3',
    }

    const moduleNames = {
        "/main/prompt/loan-performance": "Loan Performance",
        "/main/prompt/customer-service": "Customer Service",
        "/main/prompt/bank-reconciliation": "Bank Reconciliation",
    }

    const getPaginatedQueries = () => {
        const queries = Array.isArray(defaultData.queries) ? defaultData.queries : [];
        const startIndex = currentPage * queriesPerPage;
        const endIndex = startIndex + queriesPerPage;
        const paginatedQueries = queries.slice(startIndex, endIndex);

        const firstRow = paginatedQueries.slice(0, 3);
        const secondRow = paginatedQueries.slice(3, 6);

        return {
            firstRow,
            secondRow,
            hasMore: endIndex < queries.length,
            totalQueries: queries.length
        };
    };

    const checkScrollPosition = (rowRef, setArrows) => {
        if (rowRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
            const maxScrollLeft = scrollWidth - clientWidth;

            setArrows({
                showLeft: scrollLeft > 5,
                showRight: scrollLeft < maxScrollLeft - 5
            });
        }
    };

    const handleScroll = (rowRef, direction, setArrows) => {
        if (rowRef.current) {
            const scrollAmount = 300;
            rowRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
            setTimeout(() => checkScrollPosition(rowRef, setArrows), 300);
        }
    };

    const handlePageChange = (direction) => {
        if (direction === 'next') {
            setCurrentPage(prev => prev + 1);
        } else {
            setCurrentPage(prev => Math.max(0, prev - 1));
        }
        if (row1Ref.current) row1Ref.current.scrollLeft = 0;
        if (row2Ref.current) row2Ref.current.scrollLeft = 0;
        setRow1Arrows({ showLeft: false, showRight: false });
        setRow2Arrows({ showLeft: false, showRight: false });
        setEditingStates({});
        setEditedTexts({});
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            checkScrollPosition(row1Ref, setRow1Arrows);
            checkScrollPosition(row2Ref, setRow2Arrows);
        }, 100);

        return () => clearTimeout(timer);
    }, [defaultData.queries, currentPage]);

    useEffect(() => {
        const row1 = row1Ref.current;
        const row2 = row2Ref.current;

        const handleRow1Scroll = () => checkScrollPosition(row1Ref, setRow1Arrows);
        const handleRow2Scroll = () => checkScrollPosition(row2Ref, setRow2Arrows);

        if (row1) row1.addEventListener('scroll', handleRow1Scroll);
        if (row2) row2.addEventListener('scroll', handleRow2Scroll);

        return () => {
            if (row1) row1.removeEventListener('scroll', handleRow1Scroll);
            if (row2) row2.removeEventListener('scroll', handleRow2Scroll);
        };
    }, [defaultData.queries, currentPage]);

    useEffect(() => {
        const fetchData = async () => {
            // await fetchDefaultData({
            //     setLoading,
            //     setDefaultData,
            //     fetchApi,
            //     url,
            //     currentfileNo,
            //     path,
            //     defaultData,
            //     defaultStates,
            //     actBody,
            //     moduleNames,
            // });

            await fetchAllQuestions({
                setLoading,
                setDefaultData,
                fetchApi,
                url,
                path,
                defaultData,
                actBody,
                moduleNames,
            });
        };

        fetchData();
    }, [path]);

    const handleDeleteQuery = async (queryObj) => {
        const token = sessionStorage.getItem('token');
        const currentTab = sessionStorage.getItem("tabId");
        const empId = sessionStorage.getItem('user_id');

        try {
            const body = {
                "question_id": queryObj.question_id,
                "tab_id": currentTab,
                "emp_id": empId
            }
            const response = await fetchApi("DELETE", `${url.prompt.delete_question}`, token, body)
            await fetchAllQuestions({
                setLoading,
                setDefaultData,
                fetchApi,
                url,
                path,
                defaultData,
                actBody,
                moduleNames,
            });

            if (response.status) {
                setOpenModal({ success: true, message: response?.message, fail: false });
            } else {
                setOpenModal({ success: false, message: response?.message, fail: true });
            }
        } catch (error) {
            console.log(error)
        }
    }

    const handleUpdateQuery = async (newQuestion, questionId) => {
        const token = sessionStorage.getItem('token');
        const currentTab = sessionStorage.getItem("tabId");
        const empId = sessionStorage.getItem('user_id');

        try {
            const body = {
                "question_id": questionId,
                "tab_id": currentTab,
                "emp_id": empId,
                "question": newQuestion
            }
            const response = await fetchApi("PUT", `${url.prompt.update_question}`, token, body)


            if (response?.status) {
                await fetchAllQuestions({
                    setLoading,
                    setDefaultData,
                    fetchApi,
                    url,
                    path,
                    defaultData,
                    actBody,
                    moduleNames,
                });

                setEditingStates(prev => ({ ...prev, [questionId]: false }));
                setOpenModal({ success: true, message: response?.message, fail: false });

            } else {
                setEditingStates(prev => ({ ...prev, [questionId]: false }));
                setOpenModal({ success: false, message: response?.message, fail: true });
            }
        } catch (error) {
            console.log("Update error:", error);
            throw error;
        }
    }

    const handleEditClick = (e, queryObj) => {
        e.stopPropagation();
        const questionId = queryObj.question_id;
        setEditingStates(prev => ({ ...prev, [questionId]: true }));
        setEditedTexts(prev => ({ ...prev, [questionId]: queryObj.question }));

        setTimeout(() => {
            if (inputRefs.current[questionId]) {
                inputRefs.current[questionId].focus();
                inputRefs.current[questionId].select();

                const textarea = inputRefs.current[questionId];
                textarea.style.height = 'auto';
                textarea.style.height = textarea.scrollHeight + 'px';
            }
        }, 0);
    };

    const handleSaveClick = async (e, queryObj) => {
        e.stopPropagation();
        const questionId = queryObj.question_id;
        try {
            await handleUpdateQuery(editedTexts[questionId], questionId);
        } catch (error) {
            console.error('Failed to update query:', error);
        }
    };

    const handleCancelClick = (e, queryObj) => {
        e.stopPropagation();
        const questionId = queryObj.question_id;
        setEditingStates(prev => ({ ...prev, [questionId]: false }));
        setEditedTexts(prev => ({ ...prev, [questionId]: queryObj.question }));
    };

    const handleKeyPress = (e, queryObj) => {
        if (e.key === 'Enter') {
            handleSaveClick(e, queryObj);
        } else if (e.key === 'Escape') {
            handleCancelClick(e, queryObj);
        }
    };

    const handleCardClick = (queryObj) => {
        const questionId = queryObj.question_id;
        const isEditing = editingStates[questionId];
        if (!isEditing && !loadingState) {
            handleHitQuery(queryObj.question, handleSubmiQuery);
        }
    };

    useEffect(() => {
        const elementIds = [
            "abfl-wrapper1",
            "abfl-wrapper2",
            "abfl-wrapper3",
            "abfl-wrapper4",
            "abfl-wrapper5",
            "abfl-wrapper6",
        ];
        elementIds.forEach((id) => {
            const element = document.getElementById(id);

            if (element) {
                const firstChild = element.children[1];
                if (firstChild) {
                    const heightToChangeElement = firstChild.children[0];
                    if (heightToChangeElement) {
                        heightToChangeElement.style.minHeight = "50px";
                    }
                }
            }
        });
    }, [defaultData])

    const renderChartByType = (queryObj, chartAssets, theme, key) => {
        const { visualization, data_preview } = queryObj;

        if (!visualization || !data_preview || data_preview.length === 0) {
            return <div className={Styles['no-data']}>No data available</div>;
        }

        const chartType = visualization.visualization_type?.toLowerCase();
        const chartData = data_preview;

        // Check if it's multiline from visualization object
        const multilineRaw = visualization.multiline || "No";
        const isMultiline = String(multilineRaw).trim().toLowerCase() === "yes";

        switch (chartType) {
            case 'simple bar chart':
            case 'comparison bar chart':
                return (
                    <BarChart
                        key={key}
                        chartWidth={chartAssets.widths.bar}
                        chartHeight={chartAssets.heights.bar}
                        chartData={chartData}
                        chartTitle={visualization.reason || queryObj.question}
                        xEllipse={true}
                        showLabels={true}
                    />
                );

            case "multi line trend chart":
                const transformedData = transformMultilineData(chartData);
                // Convert flat format to nested format that MultiLine expects
                const formattedForMultiLine = transformedData.map(item => ({
                    ...item,
                    data: Object.entries(item)
                        .filter(([key]) => key !== 'month')
                        .map(([label, value]) => ({
                            label: label,
                            value: value
                        }))
                }));
                return (
                    <MultiLine
                        key={key}
                        chartWidth={chartAssets.widths.multiline}
                        chartHeight={chartAssets.heights.multiline}
                        chartData={formattedForMultiLine}
                        chartTitle={visualization.reason || queryObj.question}
                        xEllipse={true}
                        showLabels={true}
                    />)


            case 'trend chart':
                // Transform trend chart data to standard format with fully dynamic keys
                const transformedTrendData = chartData.map(item => {
                    const keys = Object.keys(item);
                    if (keys.length === 0) return { name: '', value: 0 };
                    
                    // First key (typically time/date field) -> name (x-axis)
                    // Second key (typically numeric value) -> value (y-axis)
                    const xAxisKey = keys[0];
                    const yAxisKey = keys[1] || keys[0];
                    
                    return {
                        name: item[xAxisKey],
                        value: item[yAxisKey]
                    };
                });

                return (
                    <LineChart
                        key={key}
                        chartWidth={chartAssets.widths.line}
                        chartHeight={chartAssets.heights.line}
                        chartData={transformedTrendData}
                        chartTitle={visualization.reason || queryObj.question}
                        xEllipse={true}
                        showLabels={true}
                    />
                );

            case 'doughnut chart':
            case 'doughnut':
                return (
                    <DonutChart
                        key={key}
                        chartWidth={chartAssets.widths.donute}
                        chartHeight={chartAssets.heights.donute}
                        chartData={chartData}
                        chartTitle={visualization.reason || queryObj.question}
                        showLabels={true}
                    />
                );

            case 'pie':
            case 'pie chart':
                return (
                    <PieChart
                        key={key}
                        chartWidth={chartAssets.widths.pie}
                        chartHeight={chartAssets.heights.pie}
                        chartData={chartData}
                        chartTitle={visualization.reason || queryObj.question}
                        showLabels={true}
                    />
                );

            case 'multiline':
                if (isValidMultilineFormat(chartData)) {
                    const transformedMultilineData = transformMultilineData(chartData);
                    return (
                        <MultiLine
                            key={key}
                            chartWidth={chartAssets.widths.multiline}
                            chartHeight={chartAssets.heights.multiline}
                            chartData={transformedMultilineData}
                            chartTitle={visualization.reason || queryObj.question}
                            xEllipse={true}
                            showLabels={true}
                        />
                    );
                } else {
                    return <div className={Styles['no-data']}>Invalid multiline data format</div>;
                }

            case 'stacked bar chart':
            case 'stacked bar':
                const transformedStackData = transformChartData(chartData, chartType);
                return (
                    <DoubleStackBar
                        key={key}
                        chartWidth={chartAssets.widths.stack}
                        chartHeight={chartAssets.heights.stack}
                        chartData={transformedStackData}
                        chartTitle={visualization.reason || queryObj.question}
                        xEllipse={true}
                        showLabels={true}
                    />
                );

            case 'table':
                return (
                    <TableChart
                        key={key}
                        chartTitle={visualization.reason || queryObj.question}
                        chartData={chartData}
                    />
                );

            default:
                return (
                    <div className={Styles['unsupported-chart']}>
                        Unsupported chart type: {chartType}
                    </div>
                );
        }
    };

     useEffect(() => { 
        const handleClickOutside = () => {
            handleCardMouseLeave();
        };
        if (tooltipState.visible) {
           document.addEventListener('click', handleClickOutside);
        }
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [tooltipState.visible]);  

    // Tooltip event handlers - at component level
    const handleCardMouseEnter = (queryObj) => {
        const questionId = queryObj.question_id;
        const cardRef = cardRefsMap.current[questionId];

        if (cardRef) {
            const rect = cardRef.getBoundingClientRect();
            setTooltipState({
                visible: true,
                questionId: questionId,
                x: rect.left + rect.width / 2,
                y: rect.top - 10,
                text: queryObj.question
            });
        }
    };

    const handleCardMouseLeave = () => {
        setTooltipState({
            visible: false,
            questionId: null,
            x: 0,
            y: 0,
            text: ''
        });
    };

    // renderQueryCard - no hooks, just regular function
    const renderQueryCard = (queryObj, index) => {
        const questionId = queryObj.question_id;
        const isEditing = editingStates[questionId];

        return (
            <div
                ref={(ref) => {
                    if (ref) {
                        cardRefsMap.current[questionId] = ref;
                    }
                }}
                style={{
                    pointerEvents: loadingState ? 'none' : "all",
                    cursor: loadingState ? "not-allowed" : (isEditing ? "default" : "pointer"),
                    opacity: loadingState ? 0.5 : 1,
                    position: 'relative'
                }}
                className={Styles['query-card']}
                key={questionId}
                data-testid={`handleHitQuery_${questionId}`}
                onClick={() => handleCardClick(queryObj)}
                onMouseEnter={() => handleCardMouseEnter(queryObj)}
                onMouseLeave={handleCardMouseLeave}
            >
                <div className={Styles['chart-sub-wrap']}>
                    <Show when={queryObj.data_preview && queryObj.data_preview.length > 0}>
                        {renderChartByType(
                            queryObj,
                            chartAssets,
                            theme,
                            `${theme}-${questionId}`
                        )}
                    </Show>
                </div>
            </div>
        );
    };

    const { firstRow, secondRow, hasMore, totalQueries } = getPaginatedQueries();
    const totalPages = Math.ceil(totalQueries / queriesPerPage);
    const showPagination = totalQueries > queriesPerPage;

    return (
        <div className={Styles["outer-container"]} ref={containerRef}>
            <div className="dash-container">
                {DashShow ?
                    <div className={Styles["chartWrapper"]}>
                        <div className={Styles['default-chart-container']}>
                            <div style={{ gridTemplateColumns: "33% 33% 33%" }} className={Styles["charts-grid"]}>
                                <div onClick={() => handleInsights("DoubleStackBar", defaultData.multiStack)} style={{ minWidth: "33%" }} data-testid='handleInsights_DoubleStackBar' className={Styles['chart-wrapper']}>
                                    <div className={Styles['chart-sub-wrap']} id="abfl-wrapper1">
                                        <p className={Styles['chart-title']}>
                                            {defaultData?.multiStack?.chart_description}
                                        </p>
                                        <Show when={defaultData.multiStack?.data?.length > 0}>
                                            <DoubleStackBar
                                                key={`${theme}-${defaultData.change}`}
                                                chartWidth={chartAssets.widths.stack}
                                                chartHeight={chartAssets.heights.stack}
                                                chartData={defaultData?.multiStack?.data}
                                                chartTitle={defaultData?.multiStack?.data_description}
                                                xEllipse={true}
                                                showLabels={true}
                                            />
                                        </Show>
                                    </div>
                                </div>

                                <div onClick={() => handleInsights("BarChart", defaultData.bar)} data-testid='handleInsights_BarChart' style={{ minWidth: "33%" }} className={Styles['chart-wrapper']}>
                                    <div className={Styles['chart-sub-wrap']} id="abfl-wrapper2">
                                        <p className={Styles['chart-title']}>{defaultData?.bar?.chart_description}</p>
                                        <Show when={defaultData?.bar?.data?.length > 0}>
                                            <BarChart
                                                key={`${theme}-${defaultData.change}`}
                                                chartWidth={chartAssets.widths.comparision}
                                                chartHeight={chartAssets.heights.comparision}
                                                chartData={defaultData.multiBar?.data}
                                                chartTitle={defaultData?.multiBar?.data_description}
                                                showLabels={true}
                                            />
                                        </Show>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    :
                    <div className={Styles["default-query-container"]} style={{ position: 'relative' }}>
                        {loading ? (
                            <div className={Styles["loading-state"]}>Loading queries...</div>
                        ) : (
                            <>
                                <div className={Styles["query-row-wrapper"]}>
                                    {row1Arrows.showLeft && (
                                        <button
                                            className={`${Styles['scroll-arrow']} ${Styles['left']}`}
                                            onClick={() => handleScroll(row1Ref, 'left', setRow1Arrows)}
                                            aria-label="Scroll left row 1"
                                        >
                                            &#8249;
                                        </button>
                                    )}

                                    <div className={Styles["query-row"]} ref={row1Ref}>
                                        {firstRow.length > 0 ? (
                                            firstRow.map((queryObj, i) => renderQueryCard(queryObj, i))
                                        ) : (
                                            <div className={Styles["no-queries"]}></div>
                                        )}
                                    </div>

                                    {row1Arrows.showRight && (
                                        <button
                                            className={`${Styles['scroll-arrow']} ${Styles['right']}`}
                                            onClick={() => handleScroll(row1Ref, 'right', setRow1Arrows)}
                                            aria-label="Scroll right row 1"
                                        >
                                            &#8250;
                                        </button>
                                    )}
                                </div>

                                {showPagination && (
                                    <div className={Styles["pagination-controls"]}>
                                        <button
                                            className={`${Styles['pagination-arrow']} ${currentPage === 0 ? Styles['disabled'] : ''}`}
                                            onClick={() => handlePageChange('prev')}
                                            disabled={currentPage === 0}
                                        >
                                            &#8249;
                                        </button>

                                        <button
                                            className={`${Styles['pagination-arrow']} ${!hasMore ? Styles['disabled'] : ''}`}
                                            onClick={() => handlePageChange('next')}
                                            disabled={!hasMore}
                                        >
                                            &#8250;
                                        </button>
                                    </div>
                                )}

                                <div className={Styles["query-row-wrapper"]}>
                                    {row2Arrows.showLeft && (
                                        <button
                                            className={`${Styles['scroll-arrow']} ${Styles['left']}`}
                                            onClick={() => handleScroll(row2Ref, 'left', setRow2Arrows)}
                                            aria-label="Scroll left row 2"
                                        >
                                            &#8249;
                                        </button>
                                    )}

                                    <div className={Styles["query-row"]} ref={row2Ref}>
                                        {secondRow.length > 0 ? (
                                            secondRow.map((queryObj, i) => renderQueryCard(queryObj, i))
                                        ) : (
                                            <div className={Styles["no-queries"]}></div>
                                        )}
                                    </div>

                                    {row2Arrows.showRight && (
                                        <button
                                            className={`${Styles['scroll-arrow']} ${Styles['right']}`}
                                            onClick={() => handleScroll(row2Ref, 'right', setRow2Arrows)}
                                            aria-label="Scroll right row 2"
                                        >
                                            &#8250;
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                }

                {/* Tooltip - Global tooltip for all cards */}
                {tooltipState.visible && (
                    <div
                        style={{
                            position: 'fixed',
                            left: `${tooltipState.x}px`,
                            top: `${tooltipState.y}px`,
                            transform: 'translateX(-50%) translateY(-100%)',
                           backgroundColor: 'rgba(231, 180, 30, 0.95)',
                            color: '#fff',
                            padding: '10px 12px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '500',
                            zIndex: 1000,
                            maxWidth: '250px',
                            wordWrap: 'break-word',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                            fontFamily: "'Montserrat', sans-serif",
                            pointerEvents: 'none',
                            animation: 'fadeIn 0.2s ease-in-out'
                        }}
                    >
                        {tooltipState.text}
                        <div
                            style={{
                                position: 'absolute',
                                bottom: '-5px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: 0,
                                height: 0,
                                borderLeft: '5px solid transparent',
                                borderRight: '5px solid transparent',
                                borderTop: '5px solid rgba(45, 12, 106, 0.95)'
                            }}
                        />
                    </div>
                )}

                <Success
                    isOpen={openModal.success}
                    setIsOpen={setOpenModal}
                    handleOnOk={() => handleCloseAfterSuccess(setOpenModal)}
                    message={openModal.message}
                    handleOnCancel={() => handleCloseAfterSuccess(setOpenModal)}
                />
                <Fail
                    isOpen={openModal.fail}
                    setIsOpen={setOpenModal}
                    handleOnOk={() => handleCloseAfterSuccess(setOpenModal)}
                    message={openModal.message}
                    handleOnCancel={() => handleCloseAfterSuccess(setOpenModal)}
                />
                <Loader loading={loading} currentPath={currentPath} />
            </div>
        </div>
    );
};

export default DefaultPrompts;