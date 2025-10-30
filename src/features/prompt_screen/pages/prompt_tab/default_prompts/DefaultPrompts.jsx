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


// export const fetchAllQuestions = async ({
//     setLoading,
//     setDefaultData,
//     fetchApi,
//     url,
//     path,
//     defaultData,
//     actBody,
//     moduleNames,
// }) => {
//     setLoading(true);
//     const token = sessionStorage.getItem('token');
//     const currentTab = sessionStorage.getItem("tabId");
//     const empId = sessionStorage.getItem('user_id');

//     try {
//         const urlParam = url.prompt.getAllQuestions
//             .replace('tabId', currentTab)
//             .replace('empId', empId);

//         const apiResponse = await fetchApi("GET", urlParam, token);

//         if (apiResponse?.status && apiResponse?.data && Array.isArray(apiResponse.data) && apiResponse.data.length > 0) {
//             const queries = apiResponse.data
//                 .map(item => ({
//                     question_id: item.question_id,
//                     question: item.question
//                 }))
//                 .sort((a, b) => b.question_id - a.question_id);

//             setDefaultData(prevData => ({
//                 ...prevData,
//                 queries: queries
//             }));

//             fetchApi("POST", url.logs.logActivity, false, {
//                 ...actBody,
//                 emp_id: empId,
//                 activity_type: `Questions fetched successfully in ${moduleNames[path]}.`,
//                 activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
//             });
//         } else {

//             setDefaultData(prevData => ({
//                 ...prevData,
//                 queries: []
//             }));

//             fetchApi("POST", url.logs.logActivity, false, {
//                 ...actBody,
//                 emp_id: empId,
//                 activity_type: `No questions found in ${moduleNames[path]}.`,
//                 activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
//             });
//         }
//     } catch (error) {
//         setDefaultData(prevData => ({
//             ...prevData,
//             queries: []
//         }));

//         fetchApi("POST", url.logs.logActivity, false, {
//             ...actBody,
//             emp_id: empId,
//             activity_type: `Failed to fetch questions in ${moduleNames[path]}: ${error.message || error}`,
//             activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
//         });
//     } finally {
//         setLoading(false);
//     }
// };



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
        console.log("fetchAllQuestions apiResponse ->", apiResponse);

        // ✅ if the API returns an array directly
        if (Array.isArray(apiResponse) && apiResponse.length > 0) {
            const apiQueries = apiResponse
                .filter(item => item?.success) // optional: only include successful ones
                .map(item => ({
                    question_id: item.ChatHistory_id,
                    question: item.question,
                    visualization: item.visualization,
                    data_preview: item.data_preview,
                    response: item.response,
                    sql_query: item.sql_query
                }))
                .sort((a, b) => b.question_id - a.question_id);

            // ✅ set to state
            setDefaultData(prevData => ({
                ...prevData,
                queries: apiQueries
            }));

            console.log("defaultData ->", apiQueries);
        } else {
            // ✅ empty case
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

            // fetchApi("POST", url.logs.logActivity, false, {
            //     ...actBody,
            //     emp_id: sessionStorage.getItem("user_id"),
            //     activity_type: `Default Charts fetched in ${moduleNames[path]}.`,
            //     activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
            // });
        } else {
            setDefaultData({ ...defaultStates, change: !defaultData?.change });

            // fetchApi("POST", url.logs.logActivity, false, {
            //     ...actBody,
            //     emp_id: sessionStorage.getItem("user_id"),
            //     activity_type: `Failed to fetch default charts in ${moduleNames[path]}.`,
            //     activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
            // });
        }
    } catch (error) {
        setDefaultData({ ...defaultStates, change: !defaultData?.change });

        // fetchApi("POST", url.logs.logActivity, false, {
        //     ...actBody,
        //     emp_id: sessionStorage.getItem("user_id"),
        //     activity_type: `Failed to fetch default charts in ${moduleNames[path]}: ${error}`,
        //     activity_timestamp: moment().format('DD-MM-YYYY HH:mm:ss')
        // });
    } finally {
        setLoading(false);
    }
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
    const queriesPerPage = 6; // 3 per row × 2 rows

    const handleInsights = (chartType, chartData) => {
        // navigate("/main/Insights", {
        //     state: {
        //         chartType,
        //         chartData,
        //     },
        // });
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
        queries: [] // Initialize as empty array instead of undefined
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

    // Get paginated queries with null checks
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

    // Check scroll position for individual rows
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

    // Handle scroll for individual rows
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

    // Handle pagination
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

    // Check scroll positions on mount and when data changes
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
            await fetchDefaultData({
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
            });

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
    }, [path, refreshQueries]);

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
            console.log("UPDATE RESPONSE->", response);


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

        // Focus and select text after state update
        setTimeout(() => {
            if (inputRefs.current[questionId]) {
                inputRefs.current[questionId].focus();
                inputRefs.current[questionId].select();

                // Adjust height to fit content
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

    const chartAssets = {
        heights: {
            stack: 210,
            bar: 210,
            donute: 200,
            line: 205,
            multiline: 205,
            comparision: 205
        },
        widths: {
            stack: 300,
            bar: 300,
            donute: 310,
            line: 300,
            multiline: 290,
            comparision: 300
        }
    }

    // Get paginated data with safe access
    const { firstRow, secondRow, hasMore, totalQueries } = getPaginatedQueries();
    const totalPages = Math.ceil(totalQueries / queriesPerPage);
    const showPagination = totalQueries > queriesPerPage;

    // Add this helper function to render the appropriate chart based on visualization type
    const renderChartByType = (queryObj, chartAssets, theme, key) => {
        const { visualization, data_preview } = queryObj;

        if (!visualization || !data_preview || data_preview.length === 0) {
            return <div className={Styles['no-data']}>No data available</div>;
        }

        console.log("queryObj->", queryObj)
        const chartType = visualization.type?.toLowerCase();
        const chartData = data_preview;

        switch (chartType) {
            case 'bar':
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

            case 'line':
                return (
                    <LineChart
                        key={key}
                        chartWidth={chartAssets.widths.line}
                        chartHeight={chartAssets.heights.line}
                        chartData={chartData}
                        chartTitle={visualization.reason || queryObj.question}
                        xEllipse={true}
                        showLabels={true}
                    />
                );

            case 'doughnut':
            case 'donut':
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
                return (
                    <PieChart
                        key={key}
                        chartWidth={chartAssets.widths.donute}
                        chartHeight={chartAssets.heights.donute}
                        chartData={chartData}
                        chartTitle={visualization.reason || queryObj.question}
                        showLabels={true}
                    />
                );

            case 'multiline':
                return (
                    <MultiLine
                        key={key}
                        chartWidth={chartAssets.widths.multiline}
                        chartHeight={chartAssets.heights.multiline}
                        chartData={chartData}
                        chartTitle={visualization.reason || queryObj.question}
                        xEllipse={true}
                        showLabels={true}
                    />
                );

            case 'stackedbar':
            case 'stacked':
                return (
                    <DoubleStackBar
                        key={key}
                        chartWidth={chartAssets.widths.stack}
                        chartHeight={chartAssets.heights.stack}
                        chartData={chartData}
                        chartTitle={visualization.reason || queryObj.question}
                        xEllipse={true}
                        showLabels={true}
                    />
                );

            case 'table':
            case 'table':
                return (
                    <TableChart
                     key={key}
                        chartTitle={visualization.reason || queryObj.question}
                        chartData={chartData}
                        height={100}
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

    // Updated renderQueryCard function
    const renderQueryCard = (queryObj, index) => {

        const questionId = queryObj.question_id;
        const isEditing = editingStates[questionId];
        console.log("Rendering query card for questionId:", queryObj, "isEditing:", isEditing);

        return (
            <div
                style={{
                    pointerEvents: loadingState ? 'none' : "all",
                    cursor: loadingState ? "not-allowed" : (isEditing ? "default" : "pointer"),
                    opacity: loadingState ? 0.5 : 1,
                }}
                className={Styles['query-card']}
                key={questionId}
                data-testid={`handleHitQuery_${questionId}`}
                onClick={() => handleCardClick(queryObj)}
            >
                {/* Chart Title/Question */}
                <div className={Styles['chart-sub-wrap']}>
                    <p className={Styles['chart-title']}>
                        {queryObj.question}
                    </p>

                    {/* Render the chart */}
                    <Show when={queryObj.data_preview && queryObj.data_preview.length > 0}>
                        {renderChartByType(
                            queryObj,
                            chartAssets,
                            theme,
                            `${theme}-${questionId}`
                        )}
                    </Show>
                </div>

                {/* Action buttons (Edit/Delete) - Optional, uncomment if needed */}
                {/* <div className={Styles['query-card-edits']}>
                <p
                    className={`${Styles['query-action']} ${Styles['query-delete']}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteQuery(queryObj);
                    }}
                    title="Delete"
                >
                    <MdDelete size={14} />
                </p>
            </div> */}
            </div>
        );
    };
    return (
        <div className={Styles["outer-container"]}>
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
                                                chartWidth={chartAssets.widths.bar}
                                                chartHeight={chartAssets.heights.bar}
                                                chartData={defaultData?.bar?.data}
                                                chartTitle={defaultData?.bar?.data_description}
                                                xEllipse={true}
                                                showLabels={true}
                                            />
                                        </Show>
                                    </div>
                                </div>

                                <div onClick={() => handleInsights("DonutChart", defaultData.donut)} data-testid='handleInsights_DonutChart' style={{ minWidth: "33%" }} className={Styles['chart-wrapper']}>
                                    <div className={Styles['chart-sub-wrap']} id="abfl-wrapper3">
                                        <p className={Styles['chart-title']}>{defaultData?.donut?.chart_description}</p>
                                        <Show when={defaultData.donut?.data?.length > 0}>
                                            <DonutChart
                                                key={`${theme}-${defaultData.change}`}
                                                chartWidth={chartAssets.widths.donute}
                                                chartHeight={chartAssets.heights.donute}
                                                chartData={defaultData.donut?.data}
                                                chartTitle={defaultData?.donut?.data_description}
                                                showLabels={true}
                                            />
                                        </Show>
                                    </div>
                                </div>
                            </div>

                            <div style={{ gridTemplateColumns: "33% 33% 33%" }} className={Styles["charts-grid"]}>
                                <div onClick={() => handleInsights("LineChart", defaultData.line)} data-testid='handleInsights_LineChart' style={{ minWidth: "33%" }} className={Styles['chart-wrapper']}>
                                    <div className={Styles['chart-sub-wrap']} id="abfl-wrapper4">
                                        <p className={Styles['chart-title']}>{defaultData?.line?.chart_description}</p>
                                        <Show when={defaultData.line?.data?.length > 0}>
                                            <LineChart
                                                key={`${theme}-${defaultData.change}`}
                                                chartWidth={chartAssets.widths.line}
                                                chartHeight={chartAssets.heights.line}
                                                chartData={defaultData.line?.data}
                                                chartTitle={defaultData?.line?.data_description}
                                                xEllipse={true}
                                                showLabels={true}
                                            />
                                        </Show>
                                    </div>
                                </div>

                                <div onClick={() => handleInsights("MultiLine", defaultData.multLine)} data-testid='handleInsights_MultiLine' style={{ minWidth: "33%" }} className={Styles['chart-wrapper']}>
                                    <div className={Styles['chart-sub-wrap']} id="abfl-wrapper5">
                                        <p className={Styles['chart-title']}>{defaultData?.multLine?.chart_description}</p>
                                        <Show when={defaultData.multLine?.data?.length > 0} >
                                            <MultiLine
                                                key={`${theme}-${defaultData.change}`}
                                                chartWidth={chartAssets.widths.multiline}
                                                chartHeight={chartAssets.heights.multiline}
                                                chartTitle={defaultData?.multLine?.data_description}
                                                chartData={defaultData.multLine?.data}
                                                xEllipse={true}
                                                showLabels={true}
                                            />
                                        </Show>
                                    </div>
                                </div>

                                <div onClick={() => handleInsights("BarChart", defaultData.multiBar)} data-testid='handleInsights_BarChart_multi' style={{ minWidth: "33%" }} className={Styles['chart-wrapper']}>
                                    <div className={Styles['chart-sub-wrap']} id="abfl-wrapper6">
                                        <p className={Styles['chart-title']}> {defaultData?.multiBar?.chart_description}</p>
                                        <Show when={defaultData.multiBar?.data?.length > 0}>
                                            <BarChart
                                                key={`${theme}-${defaultData.change}`}
                                                chartWidth={chartAssets.widths.comparision}
                                                chartHeight={chartAssets.heights.comparision}
                                                chartTitle={defaultData?.multiBar?.data_description}
                                                chartData={defaultData.multiBar?.data}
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
                        {/* Show loading or empty state */}
                        {loading ? (
                            <div className={Styles["loading-state"]}>Loading queries...</div>
                        ) : (
                            <>
                                {/* First Row with Individual Arrows */}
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

                                {/* Second Row with Individual Arrows */}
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