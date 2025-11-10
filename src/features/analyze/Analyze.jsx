import React, { useContext, useEffect } from "react";
import Styles from "./Analyze.module.css";
import { contextData } from "../../contexts/MainContext";
import { LuSparkles } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router-dom";
import analyzeIcon from "../../assets/svgs/analyzeIcon.svg";
import BreadcrumbHeader from "../../shared/breadcrumb/BreadcrumbHeader";
import { IoReturnUpBackOutline } from "react-icons/io5";
import { getBackPathFromHash } from "../favorites/Favorites";

export const currentBackPath = () => {
  const currentTab = Number(sessionStorage.getItem("tabId"));
  const val = sessionStorage.getItem("tabId");
  console.log("val->", val);
  switch (1) {
    case 1:
      return "/main/prompt/loan-performance";
    // case 2:
    //     return "/main/prompt/customer-service";
    // case 3:
    //     return "/main/prompt/bank-reconciliation";
    default:
      return undefined; // Explicitly returning undefined for better test clarity
  }
};

const Analyze = () => {

  const { analyzeData } = useContext(contextData);
  const navigate = useNavigate();
  const currentPath = useLocation()?.pathname;
  const currentTab = Number(sessionStorage.getItem("tabId"));
  const tabId = sessionStorage.getItem('tabId')
  const allPaths = {
    "/main/loan-performance/Analyze/": tabId,
    // "/main/customer-service/Analyze/": 2,
    // "/main/bank-reconciliation/Analyze/": 3,
  };
  const analyzeTabData =
    analyzeData[`analyzeTab${tabId}`] || [];
  console.log("anylyxe--->", { analyzeTabData });

  useEffect(() => {
    const element = document.getElementById("lastResponse");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  }, [analyzeData]);

  return (
    <div className={Styles["main-container"]}>
      {/* <div className={Styles["backWrapper"]}>
                <span style={{ all: 'unset', cursor: 'pointer', width: "40px" }} onClick={() => navigate("/main/prompt/loan-performance")}> <IoReturnUpBackOutline size={22} /> </span>
            </div> */}
      <div className={Styles["backWrapper"]}>
        <div className={Styles["breadcrums"]}>
          {/* <span data-testid="back-btn" style={{ all: 'unset', cursor: 'pointer', width: "40px" }} onClick={() => navigate(currentBackPath())}> <IoReturnUpBackOutline size={22} /> </span> */}
          <button
            style={{
              all: "unset",
              cursor: "pointer",
              width: "130px",
              color: "#9A9A9A",
            }}
            onClick={() => navigate(currentBackPath())}
          >
            Analyze &gt; Users
          </button>
          <h1 style={{ fontSize: "18px", marginBottom: "3px" }}>Analyze</h1>
        </div>
      </div>
      <div className={Styles.content}>
        {analyzeTabData.length > 0 ? (
          analyzeTabData.map((data, index) => {
            const lastResponse = index === analyzeTabData.length - 1;
            return (
              <div
                className={Styles.response}
                key={index}
                id={lastResponse ? "lastResponse" : ""}
              >
                <div className={Styles["question-wrapper"]}>
                  <span className={Styles["question-container"]}>
                    {/* <LuSparkles size={16} /> */}
                    <span>{data.question || "No question provided."}</span>
                  </span>
                </div>
                <div className={Styles.aiAnswer}>
                  <img className={Styles.aiIconImg} src={analyzeIcon} alt="" />
                  <div
                    className={`${Styles.validate} ${Styles.collapsed}`}
                    id={`collapsedDiv-${index}`}
                  >
                    <div className={Styles.title}>
                      <div className={Styles.titleHead}>
                        <span style={{ color: "rgb(79 47 147)" }}>
                          Response
                        </span>
                      </div>
                    </div>
                    <div className={Styles.validateOutput}>
                      <div className={Styles.responseMessage}>
                        <div className={Styles.output}>
                          {Array.isArray(data.responseJson) ? (
                            <pre>{JSON.stringify(data.responseJson, null, 2)}</pre>
                          ) : typeof data.responseJson === "object" ? (
                            <pre>{JSON.stringify(data.responseJson, null, 2)}</pre>
                          ) : (
                            data.responseJson || "No response available."
                          )}

                        </div>
                      </div>
                      <div className={Styles.query}>
                        <div className={Styles.title}>
                          <span style={{ color: "rgb(79 47 147)" }}>
                            Query:
                          </span>
                        </div>
                        <div className={Styles.output}>
                          {data.queryText || "No query provided."}
                        </div>
                      </div>
                    </div>
                    <div className={Styles.query}>
                      <div className={Styles.title}>
                        <span style={{ color: "rgb(79 47 147)" }}>
                          Query Processing Stages:
                        </span>
                      </div>
                      <div className={Styles.output}>
                        <span style={{ fontWeight: "500", marginLeft: "5px" }}>
                          Query Generation:
                        </span>{" "}
                        {`${data.query_status}`}
                      </div>
                      <div className={Styles.output}>
                        <span style={{ fontWeight: "500", marginLeft: "5px" }}>
                          Visualization:
                        </span>{" "}
                        {data.visualization_type !== null && data.visualization_type !== "Descriptive" && (
                          <span>true</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                {/* <div>
                                    {data.responseText}
                                </div> */}
              </div>
            );
          })
        ) : (
          <div className={Styles.response}>
            <p>No data to display.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analyze;
