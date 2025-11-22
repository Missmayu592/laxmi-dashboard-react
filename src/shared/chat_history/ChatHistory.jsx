import React, { useLayoutEffect,useEffect, useRef, useState } from 'react'
import Loader from '../components/loader/Loader';
import Styles from "./ChatHistory.module.css"
import { UNSAFE_createClientRoutesWithHMRRevalidationOptOut, useLocation, useNavigate } from 'react-router-dom';
import { RiSparkling2Line } from 'react-icons/ri';
import Show from '../components/show/Show';
import Descriptive from '../components/common_charts/descriptive_answer/Descriptive';
import BarChart from '../components/common_charts/bar_chart/BarChart';
import LineChart from '../components/common_charts/line_chart/LineChart';
import PieChart from '../components/common_charts/pie_chart/PieChart';
import DoubleStackBar from '../components/common_charts/double_stack_bar/DoubleStackBar';
import DonutChart from '../components/common_charts/donut_chart/DonutChart';
import expand_open from "../../assets/svgs/expand_open.svg"
import expand_close from "../../assets/svgs/expand_close.svg"
import BreadcrumbHeader from '../breadcrumb/BreadcrumbHeader';
import { IoReturnUpBackOutline } from 'react-icons/io5';
// import Loader from '../../../../shared/components/loader/Loader';
import CopyToClipboard from 'react-copy-to-clipboard';
import { MdOutlineCheck } from 'react-icons/md';
import copyIcon from "../../assets/svgs/copy.svg";
import { handleCopy } from '../../features/prompt_screen/pages/prompt_tab/PromptTab';
import TableChart from '../components/common_charts/table_chart/TableChart';
import MultiLine from '../components/common_charts/line_chart/MultiLine';


export const toggleInsight = (i, setExpandedInsights) => {
    setExpandedInsights((prevState) => ({
        ...prevState,
        [i]: !prevState[i],
    }));
};

 
const ChatHistory = () => {
    const [isLoading, setIsLoading] = useState(false);
    const location = useLocation();
    const historyData = location?.state?.item;
    const [showInsights, setShowInsights] = useState(false);
    const [firstName, setFirstName] = useState("");
    const navigate = useNavigate()
    const scrollContainerRef = useRef(null);
    const [copid, setCopied] = useState({
        copiedId: null,
        isClicked: false,
        isQuestionClicked: false,
        copiedIndex: null
    })

    useEffect(() => {
  const storedName = sessionStorage.getItem("firstName");
  if (storedName) {
    setFirstName(storedName);
  }
}, []);

    useLayoutEffect(() => {
        if (scrollContainerRef.current) {

            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;

            setTimeout(() => {
                scrollContainerRef.current.scrollTop += 1533;
            }, 100);
        }
    }, [historyData]);



    const navigateToPaths = [
        "/main/prompt/loan-performance",
        "/main/prompt/customer-service",
        "/main/prompt/bank-reconciliation"
    ];
    const handleBackNavigation = () => {
        const tabId = sessionStorage.getItem("tabId")

        if (navigateToPaths[tabId - 1]) {
            navigate(navigateToPaths[tabId - 1]); // Navigate to the corresponding path
        } else {
            navigate("/main/prompt/loan-performance"); // Optional: Fallback path if tabId doesn't match
        }
    };

    const [expandedInsights, setExpandedInsights] = useState({});

    // FIXED: Transform data same as PromptTab - converts to percentages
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

                // Calculate total for this category to compute percentages
                let categoryTotal = 0;
                series.forEach((s) => {
                    const value = s.data[categoryIndex] || 0;
                    categoryTotal += value;
                });

                // Add each series value as percentage of category total
                series.forEach((s) => {
                    const value = s.data[categoryIndex] || 0;

                    // Always add the property, even if value is 0 or percentage is 0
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

        // Already in correct format
        return rawData;
    };


    return (
        <div className={Styles['main-container'] }style={{ marginTop: '40px' }}>
            <div className={Styles["info-container"]}>
                <div className={Styles["breadcrums"]}>
                    <span
                        data-testid="back-btn"
                        style={{ all: 'unset', cursor: 'pointer', width: "40px" }}
                        onClick={handleBackNavigation}
                    >
                        <IoReturnUpBackOutline size={22} />
                    </span>

                    <h1 style={{ fontSize: "18px", marginBottom: "3px" }}>History</h1>

                    <button
                        data-testid="back-bread"
                        style={{ all: 'unset', cursor: 'pointer' }}
                        onClick={handleBackNavigation}
                    >
                        History &gt; User &gt;{firstName}
                    </button>
                </div>
            </div>
            <div
                ref={scrollContainerRef}
                className={Styles["answer-wrapper"]}
                style={{ overflowY: "auto", maxHeight: "90vh", scrollBehavior: "auto", margin: "15px" }}
            >
                {historyData?.map((item, i) => {
                    console.log('chatitem', item);

                    const date = new Date(item?.activity_timestamp);
                    const visualization_data = item?.visualization_data;
                    const visualizationType = visualization_data?.visualization_type;
                    const chartDescription = visualization_data?.chart_description;
                    const dataDescription = visualization_data?.data_description;
                    const chartData = visualization_data?.data;
                    const chartquestion = visualization_data?.question;
                    console.log('chartData', chartData, visualizationType);


                    return (
                        <div className={Styles["question-ans-block"]} key={i}>

                            <div className={Styles['chatHistory-question-block']}>
                                <div className={Styles['chatHistory-question']}>
                                    <CopyToClipboard text={item?.question} onCopy={() => handleCopy(setCopied, i, 'question')}>

                                        {
                                            copid.copiedIndex == i && copid.isQuestionClicked ? <MdOutlineCheck size={16} fill='#000' /> :
                                                <img src={copyIcon} style={{ height: '15px', cursor: 'pointer' }} title='Copy' text={chartquestion} onCopy={() => handleCopy(setCopied, i, 'question')}>
                                                </img>

                                        }
                                    </CopyToClipboard>

                                </div>

                                <div className={Styles["question-tab"]}>
                                    {item?.visualization_data?.question ? item?.visualization_data?.question : item?.visualization_data?.activity_type || item.question} 
                                </div>
                            </div>

                            <div className={Styles['chatHistory-response-content']}>
                                <div className={Styles["insights-container"]}>
                                    {(item?.visualization_data?.insights && item?.visualization_data?.visualization_type !== "descriptive") && (
                                        <>
                                            <p
                                                className={Styles['insights-title']}
                                                onClick={() => setShowInsights(!showInsights)}
                                                style={{ cursor: "pointer" }}
                                            >
                                                <span><RiSparkling2Line size={16} />&nbsp;</span>
                                                {/* <span style={{ fontWeight: "600" }}> {item?.visualization_data?.insight_title || 'Insights'}  </span> */}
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
                                                {item?.chat_answer_json?.insights
                                                    ?.filter((_, i) => i !== 0) // Skip the first insight (already displayed in the title)
                                                    .map((insight, index) => (
                                                        <li key={index}>{insight}</li>
                                                    ))}
                                            </ul> */}
                                            <p>{item?.response}</p>


                                            {/* Expandable insights with smooth transition */}
                                            <div
                                                // className={`${Styles['expandable-wrapper']} ${showInsights ? Styles['open'] : ''}`}
                                                className={`${Styles['expandable-wrapper']} ${expandedInsights[i] ? Styles['open'] : ''}`}

                                            >
                                                {/* <ul>
                                                    {item?.chat_answer_json?.expandable_insights?.map((insight, index) => (
                                                        <li key={index}>{insight}</li>
                                                    ))}
                                                </ul> */}
                                                {/* <p>{item?.visualization_data?.expandable_insights}</p> */}

                                            </div>
                                            {/* <div style={{ marginLeft: "-20px", marginBottom: "8px" }}>
                                                {!showInsights ? (
                                                    <span className={Styles['read_more']} onClick={() => setShowInsights(!showInsights)}>Read More...</span>
                                                ) : (
                                                    <span className={Styles['read_more']} onClick={() => setShowInsights(!showInsights)}>Read less...</span>
                                                )}
                                            </div> */}
                                            {/* <div style={{ marginLeft: "-20px", marginBottom: "8px" }}>
                                                {expandedInsights[i] ? (
                                                    <span
                                                        className={Styles['read_more']}
                                                        onClick={() => toggleInsight(i, setExpandedInsights)}
                                                    >
                                                        Read Less...
                                                    </span>
                                                ) : (
                                                    <span
                                                        className={Styles['read_more']}
                                                        onClick={() => toggleInsight(i, setExpandedInsights)}
                                                    >
                                                        Read More...
                                                    </span>
                                                )}
                                            </div> */}
                                        </>
                                    )}
                                </div>

                                {visualizationType === "simple bar chart" && (
                                    <>
                                        <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                        <Descriptive
                                            fontWeight="400"
                                            width="80%"
                                            content={dataDescription}
                                        />
                                        <div style={{ width: "550px" }} className={Styles["chartBorder"]}>
                                            <BarChart
                                                chartWidth={550}
                                                columnWidth="30%"
                                                bgWhite
                                                chartQuestion={chartquestion}
                                                chartData={chartData}
                                                chartName={chartDescription}
                                                dataLabels
                                                legends
                                                showLabels
                                                zoomFeature
                                                download
                                            />
                                        </div>
                                    </>
                                )}

                                {visualizationType === "comparison bar chart" && (
                                    <>
                                        <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                        <Descriptive
                                            fontWeight="400"
                                            width="80%"
                                            content={dataDescription}
                                        />
                                        <div style={{ width: "550px" }} className={Styles["chartBorder"]}>
                                            <BarChart
                                                chartWidth={550}
                                                columnWidth="30%"
                                                bgWhite
                                                chartQuestion={chartquestion}
                                                chartData={chartData}
                                                chartName={chartDescription}
                                                dataLabels
                                                legends
                                                showLabels
                                                zoomFeature
                                                reduceMinHeight
                                                download
                                            />
                                        </div>
                                    </>
                                )}

                                {visualizationType === "trend chart" && (
                                    <>
                                        <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                        <Descriptive
                                            fontWeight="400"
                                            width="80%"
                                            content={dataDescription}
                                        />
                                        <div style={{ width: "530px" }} className={Styles["chartBorder"]}>
                                            <LineChart
                                                chartWidth={530}
                                                bgWhite
                                                chartQuestion={chartquestion}
                                                chartData={chartData}
                                                chartName={chartDescription}
                                                legends
                                                showLabels
                                                zoomFeature
                                                reduceMinHeight
                                                download
                                            />
                                        </div>
                                    </>
                                )}

                                {visualizationType === "multi line trend chart" && (
                                    <>
                                        <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                        <Descriptive
                                            fontWeight="400"
                                            width="80%"
                                            content={dataDescription}
                                        />
                                        <div style={{ width: "530px" }} className={Styles["chartBorder"]}>
                                            <MultiLine
                                                chartWidth={530}
                                                bgWhite
                                                chartQuestion={chartquestion}
                                                chartData={chartData}
                                                chartName={chartDescription}
                                                legends
                                                showLabels
                                                zoomFeature
                                                reduceMinHeight
                                                download
                                            />
                                        </div>
                                    </>
                                )}

                                {visualizationType === "pie chart" && (
                                    <>
                                        <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                        <Descriptive
                                            fontWeight="400"
                                            width="80%"
                                            content={dataDescription}
                                        />
                                        <div style={{ width: "450px" }} className={Styles["chartBorder"]}>
                                            <PieChart
                                                chartData={chartData}
                                                bgWhite
                                                chartQuestion={chartquestion}
                                                chartName={chartDescription}
                                                dataLabels
                                                legends
                                                showLabels
                                                zoomFeature
                                                reduceMinHeight
                                                download
                                            />
                                        </div>
                                    </>
                                )}

                                {visualizationType === "stacked bar chart" && (
                                    <>
                                        <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                        <Descriptive
                                            fontWeight="400"
                                            width="80%"
                                            content={dataDescription}
                                        />
                                        <div style={{ widht: "530px" }} className={Styles["chartBorder"]}>
                                            <DoubleStackBar
                                                chartWidth={700}
                                                columnWidth={"40%"}
                                                bgWhite={true}
                                                chartData={transformStackedBarForComponent(Array.isArray(visualization_data?.data) ? visualization_data.data : [])}
                                                chartQuestion={chartquestion}
                                                chartName={chartDescription}
                                                dataLabels
                                                legends
                                                showLabels
                                                zoomFeature
                                                reduceMinHeight
                                                download={true}
                                            />
                                        </div>
                                    </>
                                )}

                                {visualizationType === "doughnut chart" && (
                                    <>
                                        <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                        <Descriptive
                                            fontWeight="400"
                                            width="80%"
                                            content={dataDescription}
                                        />
                                        <div style={{ width: "450px" }} className={Styles["chartBorder"]}>
                                            <DonutChart
                                                chartWidth={450}
                                                chartHeight={300}
                                                chartQuestion={chartquestion}
                                                chartData={chartData}
                                                bgWhite
                                                chartName={chartDescription}
                                                dataLabels
                                                legends
                                                showLabels
                                                zoomFeature
                                                reduceMinHeight
                                                download
                                            />
                                        </div>
                                    </>
                                )}

                                {visualizationType === "table chart" && (
                                    <>
                                        <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                        <Descriptive
                                            fontWeight="400"
                                            width="80%"
                                            content={dataDescription}
                                        />
                                        {/* <div style={{ width: "450px" }} className={Styles["chartBorder"]}> */}
                                        <TableChart
                                            chartData={chartData}
                                            chartQuestion={chartquestion}
                                        />
                                        {/* </div> */}
                                    </>
                                )}

                                {visualizationType === "descriptive" && (
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                        showIcon
                                    />
                                )}

                                {visualizationType === "No Visualization" && (
                                    <div className={Styles["chartDescription"]}>
                                        {visualization_data?.message || 'No visualization available for this response.'}
                                    </div>
                                )}

                            </div>

                            {/* <div className={Styles['chatHistory-response-copy']}>
                                <CopyToClipboard
                                    text={`${item?.visualization_data?.insight_title}  :\n${item?.visualization_data?.insights}\n${item?.visualization_data?.expandable_insights}`}
                                    onCopy={() => handleCopy(setCopied, i, 'response')}
                                >
                                    {
                                        copid.copiedIndex == i && copid.isClicked ? <MdOutlineCheck size={16} fill='#000' className={Styles['response-icon']} style={{ padding: '0px' }} /> :
                                            <img title='Copy' src={copyIcon} text={item?.visualization_data?.question} onCopy={() => handleCopy(setCopied, i, 'response')}
                                                style={{ cursor: 'pointer', color: copid.isClicked && "#000", height: '15px' }}
                                            />
                                    }
                                </CopyToClipboard>
                            </div> */}
                        </div>

                    );
                })}
                <Loader loading={isLoading} />
            </div>
        </div>
    )
}

export default ChatHistory