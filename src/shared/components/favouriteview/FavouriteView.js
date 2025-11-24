import React, { useContext, useEffect, useState } from 'react'
// import { contextData } from '../../../contexts/MainContext'
import Styles from '../../../features/prompt_screen/PromptScreen.module.css';
import StylesView from './FavouriteView.module.css'
import { useLocation } from 'react-router-dom';
import { RiSparkling2Line } from 'react-icons/ri';
import Show from '../../components/show/Show';
import BarChart from '../../components/common_charts/bar_chart/BarChart';
import PieChart from '../../components/common_charts/pie_chart/PieChart'
import LineChart from '../../components/common_charts/line_chart/LineChart';
import DoubleStackBar from '../../components/common_charts/double_stack_bar/DoubleStackBar';
import MultiLine from '../../components/common_charts/line_chart/MultiLine';
import DonutChart from '../../components/common_charts/donut_chart/DonutChart';
import TableChart from '../../components/common_charts/table_chart/TableChart';
import BreadcrumbHeader from '../../breadcrumb/BreadcrumbHeader';
import Descriptive from '../common_charts/descriptive_answer/Descriptive';

const FavouriteView = () => {
    const location = useLocation();
    const viewData = location?.state?.item;
    const preference = location?.state?.from;
    // const { viewData } = useContext(contextData);
    const [showInsights, setShowInsights] = useState(false);

    // Normalize data structure to handle both old and new API formats
    const normalizeViewData = (data) => {
        if (!data) return null;

        return {
            chat_question: data.question || data.chat_question || '',
            chat_answer_json: {
                insights: data.visualization?.insights?.[0] || data.chat_answer_json?.insights || '',
                expandable_insights: data.visualization?.insights?.[1] || data.chat_answer_json?.expandable_insights || '',
                insight_title: data.chat_answer_json?.insight_title || 'Key Insights',
                visualization_type: data.visualization?.visualization_type || data.chat_answer_json?.visualization_type || 'No Visualization',
                chart_description: data.visualization?.data_description || data.chat_answer_json?.data_description || '',
                data: data.visualization.data || data.chat_answer_json?.data,
                data_description: data.response || data.chat_answer_json?.data_description || '',
                message: data.response || data.chat_answer_json?.message || '',
                multiLine: data.visualization?.multiLine || data.chat_answer_json?.multiLine || false
            }
        }
    }

    const normalizedData = normalizeViewData(viewData);
    // let storedName = 'abc';

    const [firstName, setFirstName] = useState("");
    useEffect(() => {
        const storedName = sessionStorage.getItem("firstName");

        if (storedName) {
            setFirstName(storedName);
        }
    }, []);


    console.log('viewData', normalizedData);

    return (
        <div className={StylesView.viewDataMain}>
            <Show when={preference == "sidebar"}>
                <BreadcrumbHeader
                    breadcrumbs={["History", "Dashboard"]}
                    title="History"
                    backPath="/main/prompt/loan-performance"
                />
            </Show>
            <Show when={preference == "favorites"}>
                <BreadcrumbHeader
                    breadcrumbs={["Favorites", "User", firstName]}
                    title="Favorites"
                    backPath="/main/loan-performance/Favorites"
                />
            </Show>

            <div className={StylesView.viewDataSub}>
                <div className={StylesView.viewQuestion} >
                    {normalizedData?.chat_question}
                </div>

                <div className={StylesView["insights-container"]}>
                    {(normalizedData?.chat_answer_json?.insights && normalizedData?.chat_answer_json?.visualization_type !== "descriptive") && (
                        <>
                            <p
                                className={StylesView['insights-title']}
                                style={{ cursor: "pointer" }}
                            >
                                <span><RiSparkling2Line size={16} />&nbsp;</span>
                                <span style={{ fontWeight: "600" }}>{normalizedData?.chat_answer_json?.insight_title || ''} </span>
                            </p>

                            <p>{normalizedData?.chat_answer_json?.insights}</p>

                            <div
                                className={`${StylesView['expandable-wrapper']} ${showInsights ? StylesView['open'] : ''}`}
                            >
                                <p>{normalizedData?.chat_answer_json?.expandable_insights}</p>
                            </div>

                            <div style={{ marginLeft: "-20px", marginBottom: "8px" }}>
                                {!showInsights ? (
                                    <span className={StylesView['read_more']} onClick={() => setShowInsights(!showInsights)}>Read More...</span>
                                ) : (
                                    <span className={StylesView['read_more']} onClick={() => setShowInsights(!showInsights)}>Read less...</span>
                                )}
                            </div>
                        </>
                    )}
                </div>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "simple bar chart" || normalizedData?.chat_answer_json?.visualization_type === "bar"} >
                    <div className={StylesView.chartTitle}>{normalizedData?.chat_answer_json?.chart_description}</div>
                    <div className={StylesView.graphWrapper} style={{ width: "550px" }}>
                        <BarChart chartWidth={550} columnWidth={'30%'} bgWhite={true} chartData={normalizedData?.chat_answer_json?.data} chartName={normalizedData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} download={false} />
                    </div>
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "comparison bar chart" || normalizedData?.chat_answer_json?.visualization_type === "comparison_bar"}>
                    <div className={StylesView.chartTitle}>{normalizedData?.chat_answer_json?.chart_description}</div>
                    <div className={StylesView.graphWrapper} style={{ width: "550px" }}>
                        <BarChart chartWidth={550} columnWidth={'30%'} bgWhite={true} chartData={normalizedData?.chat_answer_json?.data} chartName={normalizedData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "trend chart" && !normalizedData?.chat_answer_json?.multiLine}>
                    <div className={StylesView.chartTitle}>{normalizedData?.chat_answer_json?.chart_description}</div>
                    <div className={StylesView.graphWrapper} style={{ width: "530px" }}>
                        <LineChart chartWidth={530} bgWhite={true} chartData={normalizedData?.chat_answer_json?.data} chartName={normalizedData?.chat_answer_json?.chart_description} dataLabels={false} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "pie chart" || normalizedData?.chat_answer_json?.visualization_type === "pie"}>
                    <div className={StylesView.chartTitle}>{normalizedData?.chat_answer_json?.chart_description}</div>
                    <div className={StylesView.graphWrapper} style={{ width: "560px" }}>
                        <PieChart chartData={normalizedData?.chat_answer_json?.data} bgWhite={true} chartName={normalizedData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "Stacked bar chart" || normalizedData?.chat_answer_json?.visualization_type === "stacked_bar"}>
                    <div className={StylesView.chartTitle}>{normalizedData?.chat_answer_json?.chart_description}</div>
                    <div className={StylesView.graphWrapper} style={{ width: "530px" }}>
                        <DoubleStackBar chartWidth={530} columnWidth={'30%'} bgWhite={true} chartData={normalizedData?.chat_answer_json?.data} content={normalizedData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "trend chart" && normalizedData?.chat_answer_json?.multiLine}>
                    <div className={StylesView.chartTitle}>{normalizedData?.chat_answer_json?.chart_description}</div>
                    <div className={StylesView.graphWrapper} style={{ width: "530px" }}>
                        <MultiLine chartWidth={530} bgWhite={true} chartData={normalizedData?.chat_answer_json?.data} content={normalizedData?.chat_answer_json?.chart_description} dataLabels={false} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "doughnut chart" || normalizedData?.chat_answer_json?.visualization_type === "doughnut"}>
                    <div className={StylesView.chartTitle}>{normalizedData?.chat_answer_json?.chart_description}</div>
                    <div className={StylesView.graphWrapper} style={{ width: "450px" }}>
                        <DonutChart chartHeight={300} chartWidth={450} bgWhite={true} chartData={normalizedData?.chat_answer_json?.data} content={normalizedData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "table" || normalizedData?.chat_answer_json?.visualization_type === null}>
                    <div className={StylesView.chartTitle}>{normalizedData?.chat_answer_json?.chart_description}</div>
                    <TableChart
                        chartData={normalizedData?.chat_answer_json?.data}
                        chartDescription={normalizedData?.chat_answer_json?.chart_description}
                        dataDescription={normalizedData?.chat_answer_json?.data_description}
                    />
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "descriptive"}>
                    <Descriptive fontWeight={'400'} width={'80%'} content={normalizedData?.chat_answer_json?.data_description} showIcon={true} />
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "gauge" || normalizedData?.chat_answer_json?.visualization_type === null}>
                    <div className={StylesView.chartTitle}>{normalizedData?.chat_answer_json?.chart_description}</div>
                    <div className={StylesView.graphWrapper} style={{ width: "550px" }}>
                        <BarChart chartWidth={550} columnWidth={'30%'} bgWhite={true} chartData={normalizedData?.chat_answer_json?.data} chartName={normalizedData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} download={false} />
                    </div>
                </Show>

                <Show when={normalizedData?.chat_answer_json?.visualization_type === "No Visualization"}>
                    <div className={Styles["chartDescription"]}>{normalizedData?.chat_answer_json?.message}</div>
                </Show>
            </div>
        </div>
    )
}

export default FavouriteView