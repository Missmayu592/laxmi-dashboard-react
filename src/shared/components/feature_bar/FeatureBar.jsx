import React, { useContext, useEffect, useRef, useState } from "react";
import Styles from "./FeatureBar.module.css";
import { useLocation, useNavigate } from "react-router-dom";
import { contextData } from "../../../contexts/MainContext";
import { decryptData } from "../../Encryptions/EncryptDecrypt";
import Show from "../show/Show";
import dataSet from "../../../assets/svgs/datasetIcon.svg";
import homeIcon from "../../../assets/svgs/homeTab.svg";
import Analyze from "../../../assets/svgs/analizIcon.svg";
import Favourites from "../../../assets/svgs/starIcon.svg";
import activeTabline from "../../../assets/svgs/acitvetabSlider.svg";
import logout from "../../../assets/svgs/logoutIcon.svg";
import { actBody } from "../../constants/activityBody";
import { url } from "../../../environments/api_urls";
import { fetchApi } from "../../services/http/HttpMethod";
import LogoutModal from "../../modals/logout/LogoutModal";
import active_favourite from "../../../assets/svgs/active-favourite.svg";
import active_analyze from "../../../assets/svgs/active-analyze.svg";
import home from "../../../assets/svgs/home.svg";
import activetabICon from "../../../assets/svgs/sidebar/acitveTavbicon-sidebar.svg"; // Imported Icon

// ... Keep your helper functions (handleOutsideClick, openModal, etc.) exactly as they are ...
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
  };
  navigate(favouritesObj[1]);
};

export const handleHome = (navigate, tabId, paths) => {
  const homeObj = {
    1: paths.loanPerformance.module,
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
  setToggleDataSet(false);
  setAnalyzePrompt(true);
  const analyzeObj = {
    1: paths.loanPerformance.analyze,
  };
  navigate(analyzeObj[1]);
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
  const [isSidebarOpen, setSidebarOpen] = useState(true);
   const { sidebarWidth } = useContext(contextData);

  const { loaderState } = useContext(contextData);
  const navigate = useNavigate();
  const { setAnalyzedata, setAnswers } = useContext(contextData);
  const tabId = parseInt(sessionStorage.getItem("tabId"));
  
  // --- FIX ADDED HERE: Get the dataset name ---
  const dataSetName = sessionStorage.getItem("datasetName"); 
  // ---------------------------------------------

  const location = useLocation();
  const path = location?.pathname;
  const [modalIsOpen, setIsOpenn] = useState(false);
  const [message, setMessage] = useState("");
  
  const menuRef = useRef(null);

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

  const paths = {
    loanPerformance: {
      module: "/main/prompt/loan-performance",
      analyze: "/main/loan-performance/Analyze/",
      favorites: "/main/loan-performance/Favorites",
      activity: "/main/loan-performance/Activity/",
    },
    customerService: {
      module: "/main/prompt/customer-service",
      favorites: "/main/customer-service/Favorites",
      analyze: "/main/customer-service/Analyze/",
    },
    bankRecol: {
      module: "/main/prompt/bank-reconciliation",
      favorites: "/main/bank-reconciliation/Favorites",
      analyze: "/main/bank-reconciliation/Analyze/",
    },
  };

  const isActive = (targetPath) => path === targetPath;

  return (
 <div
  className={Styles["featurebar-container"]}
  style={{
    marginLeft: `${sidebarWidth}px`,
    width: `calc(100% - ${sidebarWidth}px)`
  }}
>
      <button
  className={Styles.hamburgerBtn}
  onClick={() => setSidebarOpen(prev => !prev)}
>
  ☰
</button>
      
      {/* --- MOVED ACTIVE TAB INFO HERE --- */}
      {/* Make sure your FeatureBar.module.css has these classes (renamed from sidebar-...) */}
      
      <div className={Styles['activeTab-info']}>
        {/* <div>
          <img src={activetabICon} alt="" />
        </div> */}
        <div className={Styles['activeTab-subinfo']}>
          <div>
            <p className={Styles['activeTab-subinfo1']}>Current Dataset</p>
          </div>
          <div>
            {/* This variable is now defined at the top of the component */}
            <p className={Styles['activeTab-subinfo2']}>{dataSetName}</p>
          </div>
        </div>
      </div>
      {/* ---------------------------------- */}

      <button
        data-testid="handleHome"
        className={`${
          isActive(paths.loanPerformance.module) ||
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

      <button
        onClick={toggleSwitch}
        ref={menuRef}
        className={`
        ${toggleDataSet ? Styles["feature-container-active"] : Styles["feature-container"]}
        ${
          isActive(paths.loanPerformance.module) ||
          isActive(paths.customerService.module) ||
          isActive(paths.bankRecol.module)
            ? Styles["feature-container-active"]
            : ""
        }
    `}
      >
        <img
          className={Styles["feature-image"]}
          src={dataSet}
          alt=""
          style={{ height: "24px" }}
        />
        <p className={Styles["hoverTab-name"]}>Dataset</p>
      </button>

      <button
        data-testid="handleFavs"
        className={`${
          isActive(paths.loanPerformance.favorites) ||
          isActive(paths.customerService.favorites) ||
          isActive(paths.bankRecol.favorites)
            ? Styles["feature-container-active"]
            : Styles["feature-container"]
        }`}
        onClick={() => handleFavorites(setToggleDataSet, navigate, tabId, paths)}
      >
        {isActive(paths.loanPerformance.favorites) ||
        isActive(paths.customerService.favorites) ||
        isActive(paths.bankRecol.favorites) ? (
          <img className={Styles["feature-image"]} src={active_favourite} alt="" />
        ) : (
          <img className={Styles["feature-image"]} src={Favourites} alt="" />
        )}
        <p className={Styles["hoverTab-name"]}>Favorites</p>

        {(isActive(paths.loanPerformance.favorites) ||
          isActive(paths.customerService.favorites) ||
          isActive(paths.bankRecol.favorites)) && (
          <span>
            <img
              src={activeTabline}
              alt=""
              className={Styles["acitvesidebar"]}
            />
          </span>
        )}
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
        className={`${
          isActive(paths.loanPerformance.analyze)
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

        {isActive(paths.loanPerformance.analyze) && (
          <span>
            <img
              src={activeTabline}
              alt=""
              className={Styles["acitvesidebar"]}
            />
          </span>
        )}
      </button>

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