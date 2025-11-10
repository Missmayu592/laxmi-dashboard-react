import React, { useContext, useEffect, useRef, useState } from "react";
import Styles from "./FeatureBar.module.css";
import {
  FaChartLine,
  FaDatabase,
  FaHistory,
  FaUserCircle,
} from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import { contextData } from "../../../contexts/MainContext";
import { decryptData } from "../../Encryptions/EncryptDecrypt";
import Show from "../show/Show";
import dataSet from "../../../assets/svgs/datasetIcon.svg";
import homeIcon from "../../../assets/svgs/homeTab.svg";
import charTab from "../../../assets/svgs/Group 30008.svg";
import Analyze from "../../../assets/svgs/analizIcon.svg";
import Favourites from "../../../assets/svgs/starIcon.svg";
import Archieve from "../../../assets/svgs/archiveIcon.svg";
import activeTabline from "../../../assets/svgs/acitvetabSlider.svg";
import logout from "../../../assets/svgs/logoutIcon.svg";
import { actBody } from "../../constants/activityBody";
import { url } from "../../../environments/api_urls";
import { fetchApi } from "../../services/http/HttpMethod";
import divider from "../../../assets/svgs/logout-divider.svg";
import LogoutModal from "../../modals/logout/LogoutModal";
import loanPerformanceTab from "../../../assets/svgs/loanperformanceTab-icon.svg";
import customerTab from "../../../assets/svgs/Customer-Services.svg";
import customerTab_active from "../../../assets/svgs/Customer-Services-active.svg";

import bankTab from "../../../assets/svgs/BankReconciliation.svg";
import bankTab_active from "../../../assets/svgs/BankReconciliation-active.svg";
import loanperfIcon from "../../../assets/svgs/Loan-Performance.svg";
import loanperfIcon_active from "../../../assets/svgs/Loan-Performance-active.svg";
import active_chart from "../../../assets/svgs/acitve-chart.svg";
import active_favourite from "../../../assets/svgs/active-favourite.svg";
import active_dataset from "../../../assets/svgs/active-dataset.svg";
import active_archive from "../../../assets/svgs/active-archive.svg";
import active_analyze from "../../../assets/svgs/active-analyze.svg";
import home from "../../../assets/svgs/home.svg";
import moment from "moment";
import { FiActivity } from "react-icons/fi";

export const handleOutsideClick = (e, menuRef, setToggleDataSet) => {
  if (menuRef.current && !menuRef.current.contains(e.target)) {
    setToggleDataSet(false);
  }
};

export const openModal = (setIsOpenn, setMessage) => {
  setIsOpenn(true);
  setMessage("Are you sure you want to Logout?");
};

export const handleClose = (setIsOpenn) => {
  setIsOpenn(false);
};

export const handleFavorites = (setToggleDataSet, navigate, tabId, paths) => {
  setToggleDataSet(false);
  const favouritesObj = {
    1: paths.loanPerformance.favorites,
    // 2: paths.customerService.favorites,
    // 3: paths.bankRecol.favorites,
  };
  navigate(favouritesObj[1]);
};

export const handleCharts = (navigate, stateValue) => {
  navigate("/main/Defaultcharts", { state: stateValue });
};

export const handleHome = (navigate, tabId, paths) => {
  const homeObj = {
    1: paths.loanPerformance.module,
    // 2: paths.customerService.module,
    // 3: paths.bankRecol.module,
  };

  if (homeObj[tabId]) {
    navigate(homeObj[tabId]);
  }
};

export const handleAnalyzeNavigate = (
  setToggleDataSet,
  setAnalyzePrompt,
  navigate,
  tabId,
  paths
) => {
  ;
  setToggleDataSet(false);
  setAnalyzePrompt(true);
  const analyzeObj = {
    1: paths.loanPerformance.analyze,
    // 2: paths.customerService.analyze,
    // 3: paths.bankRecol.analyze
  };
  navigate(analyzeObj[1]);
  //   navigate("/main/prompt/loan-performance/Analyze");

};

export const handleActivityNavigate = (
  setToggleDataSet,
  setAnalyzePrompt,
  navigate,
  tabId,
  paths
) => {
  setToggleDataSet(false);
  setAnalyzePrompt(true);

  const activityObj = {
    [tabId]: paths.loanPerformance.activity, // <-- this makes key dynamic
  };

  navigate(activityObj[tabId]);
};

export const switchModule = (module, moduleId, navigate) => {
  // navigate(`/main/prompt/${module}`);
  navigate(`/main/prompt`);
  sessionStorage.setItem("tabId", moduleId);
};

export const handleLogout = async ({
  fetchApi,
  url,
  actBody,
  setAnalyzedata,
  setAnswers,
  navigate,
}) => {
  try {


    // await fetchApi("POST", url.logs.logActivity, false, {
    //   ...actBody,
    //   emp_id: sessionStorage.getItem("user_id"),
    //   activity_type: "Logged out.",
    //   activity_timestamp: moment().format("DD-MM-YYYY HH:mm:ss"),
    // });

    setAnalyzedata({
      analyzeTab1: [],
      analyzeTab2: [],
      analyzeTab3: [],
    });

    setAnswers({
      answerTab1: [],
      answerTab2: [],
      answerTab3: [],
    });

    sessionStorage.clear();
    navigate("/login");
  } catch (error) {
    console.error("Logout failed:", error);
  }
};


 
const FeatureBar = () => {
  const { loaderState } = useContext(contextData);
  // console.log("loaderState", loaderState)
  const navigate = useNavigate();
  const { setAnalyzedata, setAnswers } = useContext(contextData);
  const tabId = parseInt(sessionStorage.getItem("tabId"));
  const location = useLocation();
  const path = location?.pathname;
  const [modalIsOpen, setIsOpenn] = useState(false);
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState({
    loanPerformance: false,
    customerService: false,
    bankRecol: false,
  });

  const menuRef = useRef(null);

  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
const [selectedModel, setSelectedModel] = useState("gpt-4o");
const modelOptions = ["gpt-4o", "gpt-5-min"];
const modelDropdownRef = useRef(null);

useEffect(() => {
  const handleOutsideModelClick = (e) => {
    if (modelDropdownRef.current && !modelDropdownRef.current.contains(e.target)) {
      setIsModelDropdownOpen(false);
    }
  };
  document.addEventListener("mousedown", handleOutsideModelClick);
  return () => {
    document.removeEventListener("mousedown", handleOutsideModelClick);
  };
}, []);

// --- Add with other handler functions (inside the component) ---
const toggleModelDropdown = () => {
  setIsModelDropdownOpen(!isModelDropdownOpen);
};

const handleModelSelect = (model) => {
  setSelectedModel(model);
  setIsModelDropdownOpen(false);
  // You can add any logic here to update context or make an API call
  console.log("Selected model:", model);
};


  useEffect(() => {
    const listener = (e) => handleOutsideClick(e, menuRef, setToggleDataSet);
    document.addEventListener("mousedown", listener);

    return () => {
      document.removeEventListener("mousedown", listener);
    };
  }, []);

  const { setAnalyzePrompt } = useContext(contextData);

  const [toggleDataSet, setToggleDataSet] = useState(false);

  const toggleSwitch = () => {
    
    setToggleDataSet(!toggleDataSet);
    navigate("/landing-page");
  };

  // if(toggleDataSet==true)
  // {
  //     document.addEventListener("click", setToggleDataSet(false));
  // }
  const paths = {
    loanPerformance: {
      module: "/main/prompt/loan-performance",
      analyze: "/main/loan-performance/Analyze/",
      queries: "/main/loan-performance/Queries/",
      favorites: "/main/loan-performance/Favorites",
      activity: "/main/loan-performance/Activity/",
    },
    customerService: {
      module: "/main/prompt/customer-service",
      analyze: "/main/customer-service/Analyze/",
      queries: "/main/customer-service/Queries/",
      favorites: "/main/customer-service/Favorites",
      activity: "/main/customer-service/Activity/",
    },
    bankRecol: {
      module: "/main/prompt/bank-reconciliation",
      analyze: "/main/bank-reconciliation/Analyze/",
      queries: "/main/bank-reconciliation/Queries/",
      favorites: "/main/bank-reconciliation/Favorites",
      activity: "/main/bank-reconciliation/Activity/",
    },
    admin: {
      module: "/main/prompt/admin",
      archive: "/main/admin/users",
    },
    chart: {
      charts: "/main/Defaultcharts",
    },
  };

  const isActive = (targetPath) => path === targetPath;

  const role = JSON.parse(sessionStorage.getItem("role"));
  const decryptedRole = decryptData(role?.ciphertext, role?.iv);

  return (
    <div className={Styles["main-container"]}>
      <div className="split_cont">
        {/* <div title={userName} className={Styles["feature-logocontainer"]}>
                    <img src={abflLogoICon} alt="" className={Styles['featureBar-logoIcon']} />
                </div> */}

        <button
          data-testid="handleHome"
          className={`${isActive(paths.loanPerformance.module) ||
            isActive(paths.customerService.module) ||
            isActive(paths.bankRecol.module)
            ? Styles["feature-container-active"]
            : Styles["feature-container"]
            }`}
          onClick={() => handleHome(navigate, 1, paths)}
        >
          {isActive(paths.loanPerformance.module) ||
            isActive(paths.customerService.module) ||
            isActive(paths.bankRecol.module) ? (
            <img className={Styles["feature-image"]} src={homeIcon} alt="" />
          ) : (
            <img className={Styles["feature-image"]} src={home} alt="" />
          )}
          <p className={Styles["hoverTab-name"]}>Home</p>

          {(isActive(paths.loanPerformance.module) ||
            isActive(paths.customerService.module) ||
            isActive(paths.bankRecol.module)) && (
              <span className={Styles["acitvesidebar-span"]}>
                <img
                  src={activeTabline}
                  alt=""
                  className={Styles["acitvesidebar"]}
                />
              </span>
            )}
        </button>

        {/* <button data-testid='chartClick' className={`${isActive(paths?.chart?.charts) ? Styles["feature-container-active"] : Styles["feature-container"]}`}
          onClick={() => handleCharts(navigate, true)}>
          {
            (isActive(paths?.chart?.charts)) ?
              <img className={Styles["feature-image"]} src={active_chart} alt="" />
              :
              <img className={Styles["feature-image"]} src={charTab} alt="" />
          }
          <p className={Styles['hoverTab-name']}>Chart</p>

          {(isActive(paths?.chart?.charts)) && <span className={Styles["acitvesidebar-span"]} >
            <img src={activeTabline} alt="" className={Styles["acitvesidebar"]} />
          </span>}
        </button> */}

        <button onClick={toggleSwitch} ref={menuRef}
          className={`
        ${toggleDataSet ? Styles["feature-container-active"] : Styles["feature-container"]}
        ${(isActive(paths.loanPerformance.module) || isActive(paths.customerService.module) || isActive(paths.bankRecol.module)) ? Styles["feature-container-active"] : ""}
    `}                >
          <img className={Styles["feature-image"]} src={dataSet} alt="" style={{ height: '24px' }} />
          <p className={Styles['hoverTab-name']}>Dataset</p>

          {/* <Show when={toggleDataSet}>
            <ul className={Styles["dataset-list-container"]}>


              <li className={Styles["list-item"]}>
                <button
                  disabled={Boolean(loaderState)}
                  title={loaderState ? "Wait while response is being generated" : ""}
                  className={`${(isActive(paths.bankRecol.module) || tabId === 3) ? Styles.activeOption : ''}`}
                  onClick={() => switchModule('bank-reconciliation', 3, navigate)}
                >
                  {
                    (isActive(paths.bankRecol.module) || tabId === 3) ?
                      <img src={bankTab_active} alt="" className={Styles['datasetTab']} />
                      :
                      <img src={bankTab} alt="" className={Styles['datasetTab']} />
                  }

                </button>
              </li>
              <li className={Styles["list-item"]}>
                <button
                  disabled={Boolean(loaderState)}
                  title={loaderState ? "Wait while response is being generated" : ""}
                  className={`${(isActive(paths.customerService.module) || path?.includes('customer-service') || tabId === 2) ? Styles.activeOption : ''}`}
                  onClick={() => switchModule('customer-service', 2, navigate)}
                >
                  {
                    (isActive(paths.customerService.module) || path?.includes('customer-service') || tabId === 2) ?
                      <img src={customerTab_active} alt="" className={Styles['datasetTab']} />
                      :
                      <img src={customerTab} alt="" className={Styles['datasetTab']} />
                  }

                </button>
              </li>
              <li className={Styles["list-item"]}>
                <button
                  disabled={Boolean(loaderState)}
                  title={loaderState ? "Wait while response is being generated" : ""}
                  data-testid="LoanPerf"
                  className={`${(isActive(paths.loanPerformance.module) || tabId === 1) ? Styles.activeOption : ''}`}
                  onClick={() => switchModule('loan-performance', 1, navigate)}
                >
                  {
                    (isActive(paths.loanPerformance.module) || tabId === 1) ?
                      <img src={loanperfIcon_active} alt="" className={Styles['datasetTab']} />
                      :
                      <img src={loanperfIcon} alt="" className={Styles['datasetTab']} />
                  }
                </button>
              </li>
            </ul>

          </Show> */}
        </button>

        <button data-testid="handleFavs" className={`${isActive(paths.loanPerformance.favorites) || isActive(paths.customerService.favorites) || isActive(paths.bankRecol.favorites) ? Styles["feature-container-active"] : Styles["feature-container"]}`}
          onClick={() => handleFavorites(setToggleDataSet, navigate, tabId, paths)}>
          {
            (isActive(paths.loanPerformance.favorites) || isActive(paths.customerService.favorites) || isActive(paths.bankRecol.favorites)) ?
              <img className={Styles["feature-image"]} src={active_favourite} alt="" />
              :
              <img className={Styles["feature-image"]} src={Favourites} alt="" />
          }
          <p className={Styles['hoverTab-name']}>Favorites</p>

          {(isActive(paths.loanPerformance.favorites) || isActive(paths.customerService.favorites) || isActive(paths.bankRecol.favorites)) && <span>
            <img src={activeTabline} alt="" className={Styles["acitvesidebar"]} />
          </span>}
        </button>

      


        <button
          data-testid="handleAnalyze"
          onClick={() =>
            handleAnalyzeNavigate(
              setToggleDataSet,
              setAnalyzePrompt,
              navigate,
              tabId,
              paths
            )
          }
          className={`${isActive(paths.loanPerformance.analyze)
            ? Styles["feature-container-active"]
            : Styles["feature-container"]
            }`}
        >
          {isActive(paths.loanPerformance.analyze) ? (
            <img
              className={Styles["feature-image"]}
              src={active_analyze}
              alt=""
            />
          ) : (
            <img className={Styles["feature-image"]} src={Analyze} alt="" />
          )}
          <p className={Styles["hoverTab-name"]}>Analyze</p>

          {(isActive(paths.loanPerformance.analyze)) && (
            <span>
              <img
                src={activeTabline}
                alt=""
                className={Styles["acitvesidebar"]}
              />
            </span>
          )}
        </button>


            <div className={Styles["model-dropdown-container"]} ref={modelDropdownRef}>
  <button onClick={toggleModelDropdown} className={Styles["model-dropdown-button"]}>
    <span>{selectedModel}</span>
    <span className={`${Styles["model-dropdown-arrow"]} ${isModelDropdownOpen ? Styles["open"] : ""}`}>
      ▼
    </span>
  </button>
  {isModelDropdownOpen && (
    <ul className={Styles["model-dropdown-list"]}>
      {modelOptions.map((model) => (
        <li
          key={model}
          className={Styles["model-dropdown-item"]}
          onClick={() => handleModelSelect(model)}
        >
          {model}
        </li>
      ))}
    </ul>
  )}
</div>

          {/* <button data-testid="handleUser" className={`${isActive(paths.admin.archive) ? Styles["feature-container-active"] : Styles["feature-container"]}`}
          onClick={() => navigate('/main/admin/users')}>
          {
            isActive(paths.admin.archive) ?
              <img className={Styles["feature-image"]} src={active_archive} alt="" />
              :
              <img className={Styles["feature-image"]} src={Archieve} alt="" />
          }
          <p className={Styles['hoverTab-name']}>Archive</p>

          {isActive(paths.admin.archive) && <span>
            <img src={activeTabline} alt="" className={Styles["acitvesidebar"]} />
          </span>}
        </button> */}

        {/* <button
          data-testid="handleAnalyze"
          onClick={() => handleActivityNavigate(setToggleDataSet, setAnalyzePrompt, navigate, tabId, paths)}
          className={`${(isActive(paths.loanPerformance.activity) || isActive(paths.customerService.activity) || isActive(paths.bankRecol.activity)) ? Styles["feature-container-active"] : Styles["feature-container"]}`}
        >
          {
            (isActive(paths.loanPerformance.activity) || isActive(paths.customerService.activity) || isActive(paths.bankRecol.activity)) ?
              // <img className={Styles["feature-image"]} src={active_analyze} alt="" />
              <FiActivity color='#651FFB' size={18} />
              :
              // <img className={Styles["feature-image"]} src={Analyze} alt="" />
              <FiActivity color='#6a6969' size={18} />

          }
          <p className={Styles['hoverTab-name']}>Activity</p>

          {(isActive(paths.loanPerformance.activity) || isActive(paths.customerService.activity) || isActive(paths.bankRecol.activity)) && <span>
            <img src={activeTabline} alt="" className={Styles["acitvesidebar"]} />
          </span>}
        </button> */}
      </div>
      {/* <img src={divider} alt="" /> */}
      <div
        className={Styles["logout-tab"]}
        onClick={() => openModal(setIsOpenn, setMessage)}
      >
        <img src={logout} alt="" className={Styles["feature-image"]} />
      </div>
      <LogoutModal
        isOpen={modalIsOpen}
        message={message}
        handleOnCancel={() => handleClose(setIsOpenn)}
        handleOnOk={() =>
          handleLogout({
            fetchApi,
            url,
            actBody,
            setAnalyzedata,
            setAnswers,
            navigate,
          })
        }
      />
    </div>
  );
};

export default FeatureBar;
