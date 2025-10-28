import React, { useContext, useEffect } from 'react';
import Styles from '../analyze/Analyze.module.css';
import { useLocation, useNavigate } from 'react-router-dom';

export const currentBackPath = () => {
    
    const currentTab = Number(sessionStorage.getItem("tabId"))
    const val = sessionStorage.getItem("tabId")
    switch (currentTab) {
        case currentTab:
            return "/main/prompt/loan-performance";
        // case 2:
        //     return "/main/prompt/customer-service";
        // case 3:
        //     return "/main/prompt/bank-reconciliation";
        default:
            return undefined; // Explicitly returning undefined for better test clarity
    }
};


const Activity = () => {
    const navigate = useNavigate()

    return (
        <div className={Styles['main-container']}>
            {/* <div className={Styles["backWrapper"]}>
                <span style={{ all: 'unset', cursor: 'pointer', width: "40px" }} onClick={() => navigate("/main/prompt/loan-performance")}> <IoReturnUpBackOutline size={22} /> </span>
            </div> */}
            <div className={Styles["backWrapper"]}>
                <div className={Styles["breadcrums"]}>
                    {/* <span data-testid="back-btn" style={{ all: 'unset', cursor: 'pointer', width: "40px" }} onClick={() => navigate(currentBackPath())}> <IoReturnUpBackOutline size={22} /> </span> */}
                    <button style={{ all: 'unset', cursor: 'pointer',width:'130px',color:'#9A9A9A'}} onClick={() => navigate(currentBackPath())}>Activity &gt; Users</button>
                    <h1 style={{ fontSize: "18px", marginBottom: "3px" }}>Activity</h1>
                </div>
            </div>
            <div className={Styles.content}>
                <p>activity</p>
            </div>
        </div>
    );

};

export default Activity;
