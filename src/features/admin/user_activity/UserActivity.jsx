import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Styles from './UserActivity.module.css';
import { useLocation, useNavigate } from 'react-router-dom';
import { decryptData } from '../../../shared/Encryptions/EncryptDecrypt';
import { fetchApi } from '../../../shared/services/http/HttpMethod';
import { url } from '../../../environments/api_urls';
import { RiSparkling2Line } from 'react-icons/ri';
import Show from '../../../shared/components/show/Show';
import Descriptive from '../../../shared/components/common_charts/descriptive_answer/Descriptive';
import BarChart from '../../../shared/components/common_charts/bar_chart/BarChart';
import LineChart from '../../../shared/components/common_charts/line_chart/LineChart';
import PieChart from '../../../shared/components/common_charts/pie_chart/PieChart';
import DoubleStackBar from '../../../shared/components/common_charts/double_stack_bar/DoubleStackBar';
import MultiLine from '../../../shared/components/common_charts/line_chart/MultiLine';
import DonutChart from '../../../shared/components/common_charts/donut_chart/DonutChart';
import TableChart from '../../../shared/components/common_charts/table_chart/TableChart';
import { BiArrowBack } from 'react-icons/bi';
import { IoReturnUpBackOutline } from 'react-icons/io5';
import Loader from '../../../shared/components/loader/Loader';
import moment from 'moment';



    export const toggleInsight = (i, setExpandedInsights, expandedInsights) => {
    setExpandedInsights((prevState) => ({
        ...prevState,
        [i]: !prevState[i], 
    }));
};

const UserActivity = () => {
    const [historyData, setHistoryData] = useState([])
    const [isLoading, setIsLoading] = useState(true);
    const [showInsights, setShowInsights] = useState(false);
    const role = JSON.parse(sessionStorage.getItem('role'));
    const decryptedRole = decryptData(role?.ciphertext, role?.iv)
    const location = useLocation();
    const { rowData } = location?.state || {};
    const viewData = location?.state?.item;
    const navigate = useNavigate();
    // useEffect(() => {
    //     if (decryptedRole !== 'admin') {
    //         navigate(-1);
    //     }
    // }, [])
    const scrollContainerRef = useRef(null);

    const token = sessionStorage.getItem('token');
    const fetchData = async () => {
        const bodyToSend = {
            emp_id: rowData?.["Employee Id"],
            name: rowData?.["Employee Name"],
            role: rowData?.Role,
            start: rowData?.start,
            end: rowData?.end,
            tab_id: rowData?.tab_id,
        };

        try {
            const getResponse = await fetchApi("POST", url.history.getUserHistory, token, bodyToSend);
            if (getResponse.success) {
                setHistoryData(getResponse);
            }
        } catch (error) {
            console.error(error);
        }
    };

    useLayoutEffect(() => {
        fetchData();

        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 10000);

        return () => clearTimeout(timer);
    }, []);
    useLayoutEffect(() => {
        if (scrollContainerRef.current) {

            scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;

            setTimeout(() => {
                scrollContainerRef.current.scrollTop += 1533;
            }, 100);
        }
    }, [historyData]);

    const options = {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    };

    const [expandedInsights, setExpandedInsights] = useState({});


    // const toggleInsight = (i) => {
    //     setExpandedInsights((prevState) => ({
    //         ...prevState,
    //         [i]: !prevState[i], 
    //     }));
    // };

    return (
        <div className={Styles['main-container']} >

            <div className={Styles["info-container"]}>
                <div className={Styles["breadcrums"]}>
                    <span data-testid="back-btn" style={{ all: 'unset', cursor: 'pointer', width: "40px" }} onClick={() => navigate(-1)}> <IoReturnUpBackOutline size={22} /> </span>
                    <h1 style={{ fontSize: "18px", marginBottom: "3px" }}>History</h1>
                    <button style={{ all: 'unset', cursor: 'pointer' }} onClick={() => navigate(-1)}>History &gt; Users</button>
                </div>
                <div className={Styles["user-details"]}>
                    <span className={Styles["user-name"]}>{rowData?.["Employee Name"]}</span>
                    <span className={Styles["user-role"]}>{rowData?.Role}</span>
                </div>
            </div>
            <div
                className={Styles["answer-wrapper"]}
                ref={scrollContainerRef}
                style={{ overflowY: "auto", maxHeight: "80vh", scrollBehavior: "auto", }}
            >
                {historyData?.sessions
                    ?.filter(
                        (item) =>
                            item?.chat_answer_json !== null &&
                            typeof item?.chat_answer_json === "object"
                    )
                    ?.map((item, i) => {
                        const date = moment(item?.activity_timestamp, "DD-MM-YYYY HH:mm:ss").format("YYYY-MM-DD HH:mm:ss");
                        const responseText = item?.chat_answer_json;
                        const visualizationType = responseText?.visualization_type;
                        const chartDescription = responseText?.chart_description;
                        const dataDescription = responseText?.data_description;
                        const chartData = item?.chat_answer_json?.data;
                        const chartQuestion=item?.chat_question;

                        return (
                            <div className={Styles["question-ans-block"]} key={i}>
                                <div className={Styles["question-tab"]}>
                                    {item?.chat_question ? item?.chat_question : item?.activity_type}
                                </div>
                                <div style={{ color: 'gray' }}>
                                    {`${item?.activity_type}  ${date}`}
                                </div>

                                <div className={Styles["insights-container"]}>
                                    {(responseText?.insights && responseText?.visualization_type !== "descriptive") && (
                                        <>
                                            <p
                                                className={Styles['insights-title']}
                                                // onClick={() => setShowInsights(!showInsights)}
                                                style={{ cursor: "pointer" }}
                                            >
                                                <span><RiSparkling2Line size={16} />&nbsp;</span>
                                                <span style={{ fontWeight: "600" }}>  {responseText?.insight_title || ''}</span>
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
                                            <p>{responseText?.insights}</p>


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
                                                <p>{responseText?.expandable_insights}</p>

                                            </div>
                                          

                                            <div style={{ marginLeft: "-20px", marginBottom: "8px" }}>
                                                {expandedInsights[i] ? (
                                                    <span
                                                        className={Styles['read_more']}
                                                        onClick={() => toggleInsight(i,setExpandedInsights,expandedInsights)} 
                                                    >
                                                        Read Less...
                                                    </span>
                                                ) : (
                                                    <span
                                                        className={Styles['read_more']}
                                                        onClick={() => toggleInsight(i,setExpandedInsights,expandedInsights)} 
                                                    >
                                                        Read More...
                                                    </span>
                                                )}
                                            </div>

                                        </>
                                    )}
                                </div>

                                <Show when={visualizationType === "simple bar chart"}>
                                    <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                    />
                                    <div style={{ width: "550px" }} className={Styles['chart-border']}>
                                        <BarChart
                                            chartWidth={550}
                                            columnWidth="30%"
                                            bgWhite
                                            chartQuestion={chartQuestion}
                                            chartData={chartData}
                                            chartName={chartDescription}
                                            dataLabels
                                            legends
                                            showLabels
                                            zoomFeature
                                            download
                                        />
                                    </div>
                                </Show>

                                <Show when={visualizationType === "comparison bar chart"}>
                                    <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                    />
                                    <div style={{ width: "550px" }} className={Styles['chart-border']}>
                                        <BarChart
                                            chartWidth={550}
                                            columnWidth="30%"
                                            bgWhite
                                            chartQuestion={chartQuestion}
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
                                </Show>

                                <Show
                                    when={visualizationType === "trend chart" && !responseText?.multiLine}
                                >
                                    <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                    />
                                    <div style={{ width: "530px" }} className={Styles['chart-border']}>
                                        <LineChart
                                            chartWidth={530}
                                            bgWhite
                                            chartQuestion={chartQuestion}
                                            chartData={chartData}
                                            chartName={chartDescription}
                                            legends
                                            showLabels
                                            zoomFeature
                                            reduceMinHeight
                                            download
                                        />
                                    </div>
                                </Show>

                                <Show
                                    when={visualizationType === "trend chart" && responseText?.multiLine}
                                >
                                    <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                    />
                                    <div style={{ width: "530px" }} className={Styles['chart-border']}>
                                        <MultiLine
                                            chartWidth={530}
                                            bgWhite
                                            chartQuestion={chartQuestion}
                                            chartData={chartData}
                                            chartName={chartDescription}
                                            legends
                                            showLabels
                                            zoomFeature
                                            reduceMinHeight
                                            download
                                        />
                                    </div>
                                </Show>

                                <Show when={visualizationType === "pie chart"}>
                                    <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                    />
                                    <div style={{ width: "500px" }} className={Styles['chart-border']}>
                                        <PieChart
                                            chartData={chartData}
                                            bgWhite
                                            chartQuestion={chartQuestion}
                                            chartName={chartDescription}
                                            dataLabels
                                            legends
                                            showLabels
                                            zoomFeature
                                            reduceMinHeight
                                            download
                                        />
                                    </div>
                                </Show>

                                <Show when={visualizationType === "Stacked bar chart"}>
                                    <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                    />
                                    <div style={{ width: "500px" }} className={Styles['chart-border']}>
                                        <DoubleStackBar
                                            chartData={chartData}
                                            bgWhite
                                            chartQuestion={chartQuestion}
                                            chartName={chartDescription}
                                            dataLabels
                                            legends
                                            showLabels
                                            zoomFeature
                                            reduceMinHeight
                                            download
                                        />
                                    </div>
                                </Show>

                                <Show when={visualizationType === "doughnut chart"}>
                                    <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                    />
                                    <div style={{ width: "450px" }} className={Styles['chart-border']}>
                                        <DonutChart
                                            chartWidth={450}
                                            chartHeight={300}
                                            chartData={chartData}
                                            chartQuestion={chartQuestion}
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
                                </Show>

                                <Show when={visualizationType === "descriptive"}>
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                        showIcon
                                        fontSize="11pt"
                                    />
                                </Show>

                                <Show when={visualizationType === "table"}>
                                    <div className={Styles["chartTitle"]}>{chartDescription}</div>
                                    <Descriptive
                                        fontWeight="400"
                                        width="80%"
                                        content={dataDescription}
                                    />
                                    <TableChart
                                        chartData={chartData}
                                        chartName={chartDescription}
                                        dataDescription={item?.data_description}
                                        chartQuestion={chartQuestion}

                                    />
                                </Show>

                                <Show when={visualizationType === "No Visualization"}>
                                    <div className={Styles["chartDescription"]}>
                                        {responseText?.message}
                                    </div>
                                </Show>
                            </div>
                        );
                    })}
                <Loader loading={isLoading} />
            </div>
        </div>
    )

}
export default UserActivity
