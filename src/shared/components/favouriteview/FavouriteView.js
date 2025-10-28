import React, { useContext, useState } from 'react'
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

console.log('viewData',viewData);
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
                    breadcrumbs={["Favorites", "Users"]}
                    title="Favorites"
                    backPath="/main/loan-performance/Favorites"
                />
            </Show>

            <div className={StylesView.viewDataSub}>
                <div className={StylesView.viewQuestion} >
                    {viewData?.chat_question}

                </div>
                <div className={StylesView["insights-container"]}>
                    {(viewData?.chat_answer_json?.insights && viewData?.chat_answer_json?.visualization_type !== "descriptive") && (
                        <>
                            <p
                                className={StylesView['insights-title']}
                                // onClick={() => setShowInsights(!showInsights)}
                                style={{ cursor: "pointer" }}
                            >
                                <span><RiSparkling2Line size={16} />&nbsp;</span>
                                <span style={{fontWeight:"600"}}>{viewData?.chat_answer_json?.insight_title || ''} </span> 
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
                            <p>{viewData?.chat_answer_json?.insights}</p>


                            {/* Expandable insights with smooth transition */}
                            <div
                                className={`${StylesView['expandable-wrapper']} ${showInsights ? StylesView['open'] : ''}`}
                            >
                                {/* <ul>
                                                    {item?.chat_answer_json?.expandable_insights?.map((insight, index) => (
                                                        <li key={index}>{insight}</li>
                                                    ))}
                                                </ul> */}
                                <p>{viewData?.chat_answer_json?.expandable_insights}</p>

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
                <Show when={viewData?.chat_answer_json?.visualization_type === "simple bar chart"} >
                    <div className={StylesView.chartTitle}>{viewData?.chat_answer_json?.chart_description}</div>

                    <div className={StylesView.graphWrapper} style={{ width: "550px" }}>
                        <BarChart chartWidth={550} columnWidth={'30%'} bgWhite={true}  chartData={viewData?.chat_answer_json?.data} chartName={viewData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} download={false} />
                    </div>
                </Show>
                <Show when={viewData?.chat_answer_json?.visualization_type === "comparison bar chart"}>
                    <div className={StylesView.chartTitle}>{viewData?.chat_answer_json?.chart_description}</div>

                    <div className={StylesView.graphWrapper} style={{ width: "550px" }}>
                        <BarChart chartWidth={550} columnWidth={'30%'} bgWhite={true} chartData={viewData?.chat_answer_json?.data} chartName={viewData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>
                <Show when={viewData?.chat_answer_json?.visualization_type === "trend chart" && !viewData?.chat_answer_json?.multiLine}>
                    <div className={StylesView.chartTitle}>{viewData?.chat_answer_json?.chart_description}</div>

                    <div className={StylesView.graphWrapper} style={{ width: "530px" }}>
                        <LineChart chartWidth={530} bgWhite={true} chartData={viewData?.chat_answer_json?.data} chartName={viewData?.chat_answer_json?.chart_description} dataLabels={false} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>
                <Show when={viewData?.chat_answer_json?.visualization_type === "pie chart"}>
                    <div className={StylesView.chartTitle}>{viewData?.chat_answer_json?.chart_description}</div>

                    <div className={StylesView.graphWrapper} style={{ width: "560px" }}>
                        <PieChart chartData={viewData?.chat_answer_json?.data} bgWhite={true} chartName={viewData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>

                <Show when={viewData?.chat_answer_json?.visualization_type === "Stacked bar chart"}>
                    <div className={StylesView.chartTitle}>{viewData?.chat_answer_json?.chart_description}</div>

                    <div className={StylesView.graphWrapper} style={{ width: "530px" }}>
                        <DoubleStackBar chartWidth={530} columnWidth={'30%'} bgWhite={true} chartData={viewData?.chat_answer_json?.data} content={viewData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>
                <Show when={viewData?.chat_answer_json?.visualization_type === "trend chart" && viewData?.chat_answer_json?.multiLine}>
                    <div className={StylesView.chartTitle}>{viewData?.chat_answer_json?.chart_description}</div>

                    <div className={StylesView.graphWrapper} style={{ width: "530px" }}>
                        <MultiLine chartWidth={530} bgWhite={true} chartData={viewData?.chat_answer_json?.data} content={viewData?.chat_answer_json?.chart_description} dataLabels={false} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>
                <Show when={viewData?.chat_answer_json?.visualization_type === "doughnut chart"}>
                    <div className={StylesView.chartTitle}>{viewData?.chat_answer_json?.chart_description}</div>

                    <div className={StylesView.graphWrapper} style={{ width: "450px" }}>
                        <DonutChart chartHeight={300} chartWidth={450} bgWhite={true} chartData={viewData?.chat_answer_json?.data} content={viewData?.chat_answer_json?.chart_description} dataLabels={true} legends={true} showLabels={true} zoomFeature={true} reduceMinHeight={true} download={false} />
                    </div>
                </Show>
                <Show when={viewData?.chat_answer_json?.visualization_type === "table"}>
                    <div className={StylesView.chartTitle}>{viewData?.chat_answer_json?.chart_description}</div>

                    <TableChart
                        chartData={viewData?.chat_answer_json?.data}
                        chartDescription={viewData?.chat_answer_json?.chart_description}
                        dataDescription={viewData?.chat_answer_json?.data_description}
                    />
                </Show>
                <Show when={viewData?.chat_answer_json?.visualization_type === "descriptive"}>
                    <Descriptive fontWeight={'400'} width={'80%'} content={viewData?.chat_answer_json?.data_description} showIcon={true} />
                </Show>
                <Show when={viewData?.chat_answer_json?.visualization_type === "No Visualization"}>
                    <div className={Styles["chartDescription"]}>{viewData?.chat_answer_json?.message}</div>
                </Show>
            </div>

        </div>
    )
}

export default FavouriteView