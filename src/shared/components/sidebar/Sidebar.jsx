
import React, { useContext, useEffect, useState } from 'react';
import Styles from './Sidebar.module.css';
import { IoIosArrowDown, IoIosArrowDropdownCircle, IoIosArrowDropupCircle, IoIosArrowUp } from 'react-icons/io';
import { contextData } from '../../../contexts/MainContext';
import { useLocation, useNavigate } from 'react-router-dom';
import Show from '../show/Show';
import { decryptData } from '../../Encryptions/EncryptDecrypt';
import { fetchApi } from '../../services/http/HttpMethod';
import { url } from '../../../environments/api_urls';
// import abflLogo from "../../../assets/svgs/aditya-birla-capital 2.svg"
import activetabICon from "../../../assets/svgs/sidebar/acitveTavbicon-sidebar.svg"
import starsIcon from "../../../assets/svgs/sidebar/starsIcon.svg"
import hiImage from "../../../assets/svgs/hello.svg"
import userImage from "../../../assets/images/userImage.png"
import newChat from "../../../assets/svgs/sidebar/newChat.svg"


export const handleNewChat = async ({
    fetchApi,
    url,
    allPaths,
    currentPath,
    setAnswers,
    setFetchLeftHistory,
}) => {
    const newBody = {
        emp_id: sessionStorage.getItem('userId'),
        tab_id: allPaths[currentPath],
    };

    try {
        const token = sessionStorage.getItem('token');
        const newChat = await fetchApi(
            "POST",
            url.prompt.newChat,
            token,
            newBody
        );

        if (newChat?.success) {
            setAnswers((prevAnswers) => {
                const key = `answerTab${allPaths[currentPath]}`;
                return {
                    ...prevAnswers,
                    [key]: [],
                };
            });
            setFetchLeftHistory(true);
        }
    } catch (error) {
        console.error("New chat error:", error);
    }
};


export const fetchHistory = async (fetchApi, url, allPaths, path, tabId, setHistory) => {
    const token = sessionStorage.getItem('token');
    const emp = sessionStorage.getItem("userId");
    const bodytoSend = {
        // "emp_id": emp,
        // "tab_id": allPaths[path] || tabId

        "dataset_id": tabId,
        "username": "PN1758"
    };
    try {
        const response = await fetchApi("POST", url?.history.getpastHistory, token, bodytoSend);
        console.log("response?.data", response?.data);
        if (response.success) {
            setHistory(response?.data);
        } else {
            setHistory({});
        }
    } catch (error) {
        setHistory({});
    }
};


export const handleHistoryView = (item, navigate, allPaths, path) => {
    console.log("item from history", item);

    const selectedPath = allPaths?.[path] || null;

    navigate("/main/ChatHistory", {
        state: {
            item,
            from: "sidebar",
            selectedPath
        }
    });
};



const Sidebar = () => {

    const navigate = useNavigate();
    const tabId = parseInt(sessionStorage.getItem('tabId'));


    const [history, setHistory] = useState({})
    const { fetchLeftHistory, setCurrentTab, currentTab, setAnalyzePrompt, answers, setAnswers, setFetchLeftHistory } = useContext(contextData);
    const location = useLocation();
    const path = location?.pathname;
    setCurrentTab(currentTab)
    console.log("Location->", location)

    const dataSetName = sessionStorage.getItem("datasetName")
    const allPaths = {
        "/main/prompt/loan-performance": 1,
        // "/main/prompt/customer-service": 2,
        // "/main/prompt/bank-reconciliation": 3,
    }
    const tabNames = {
        "/main/prompt/loan-performance": "loan-performance",
        // "/main/prompt/customer-service": "Customer Services",
        // "/main/prompt/bank-reconciliation": "Bank Reconciliation",
    }


    const currentPath = Object.keys(allPaths).find((key) => allPaths[key] === tabId);
    // const currentTabName = currentPath ? tabNames[currentPath] : "Default Tab";
    const currentTabName = currentTab;


    const role = JSON.parse(sessionStorage.getItem('role'));
    const decryptedRole = decryptData(role?.ciphertext, role?.iv)

    useEffect(() => {
        fetchHistory(fetchApi, url, allPaths, path, tabId, setHistory);
    }, [fetchLeftHistory, answers]);

    const types = Object.keys(history) || [];
    const past = {
        "today": "Today",
        "yesterday": "Yesterday",
        "last_7_days": "Last 7 Days",
        "last_30_days": "Last 30 Days"
    }


    const [expanded, setExpanded] = useState({});

    const toggleExpand = (historyName) => {
        setExpanded((prev) => ({
            ...prev,
            [historyName]: !prev[historyName]
        }));
    };

    const HistoryTab = ({ historyName }) => {

        return (
            <div className={' '} >
                <Show when={history[historyName]?.length > 0}>
                    {console.log("past[historyName]", past[historyName])}
                    <p className={Styles['history-name']}>{past[historyName]}</p>
                    {/* <div className={Styles["past-history-list-container"]}> */}
                    <div className={`${Styles["past-history-list-container"]} ${expanded[historyName] ? Styles.expanded : ""}`}
                    >
                        {
                            history[historyName]?.slice(0, expanded[historyName] ? history[historyName].length : 3).map((item) => {
                                return (
                                    <p
                                        key={item?.id}
                                        onClick={() => handleHistoryView(item?.chats, navigate, allPaths, path)}
                                        className={Styles["question"]}
                                        title={item?.panel_chat_question}
                                    >
                                        {item?.panel_chat_question}
                                    </p>
                                );
                            })
                        }

                        <button
                            className={Styles['sidebar-viewMore']} style={{ display: history[historyName].length > 3 ? 'block' : 'none' }}
                            onClick={() => toggleExpand(historyName)}
                        >
                            {expanded[historyName] ? 'View Less' : 'View More'}
                        </button>

                    </div>
                </Show>
            </div>
        )
    }

    const userName = sessionStorage.getItem("userName");

    // const userName = sessionStorage.getItem("user_name")

    // const nameParts = userName?.split(' ');


    // const firstName = nameParts?.[0] || "";
    // const lastNameInitial = nameParts?.[1]?.charAt(0)?.toUpperCase() || "";


    // const Name = `${firstName} ${lastNameInitial}.`

    return (
        <div className={Styles.sidebar} key={history}>
            <div className={Styles['sidebar-userInfo-main']}>
                <div className={Styles.logo}>
                    <div className={Styles['sidebar-userInfo']}>
                        <div>
                            <img src={userImage} alt="" className={Styles['sidebar-userIcon']} />
                        </div>
                        <div className={Styles['user-subInfo']}>
                            <div className={Styles['user-subInfo-hello']}>
                                <p>Hello,</p>
                                <span><img src={hiImage} alt="" className={Styles['sidebar-user-hiImage']} /></span>
                            </div>
                            <div className={Styles['sidebar-username']}>{userName}</div>
                        </div>
                    </div>

                </div>
                <div className={Styles['sidebar-IntelligentAssistant-container']}>
                    <div className={Styles['sidebar-IntelligentAssistant']}>
                        <div><img src={starsIcon} alt="Stars Icon" style={{ height: '20px' }} /></div>
                        <p className={Styles['sidebar-IntelligentAssistant-p']}>Intelligent Assistant!</p>
                    </div>

                    <div onClick={() => handleNewChat({
                        fetchApi,
                        url,
                        allPaths,
                        currentPath,
                        setAnswers,
                        setFetchLeftHistory,
                    })} className={Styles['newChat-div']}>
                        <img src={newChat} alt="New Chat" style={{ width: '80px', position: "absolute", zIndex: "1" }} />
                    </div>
                </div>


            </div>


            {/* <div className={Styles.sidebarWrapper}>
                <div className={Styles.wrapperTab}>
                    <div
                        onClick={() => toggleSection('loanPerformance')}
                        // className={Styles.sidebarItem}
                        data-testid='Loan_Performance'
                        className={`${Styles.sidebarItem} ${(isActive(paths.loanPerformance.module) || path?.includes('loan-performance')) ? Styles.activeSidebarItem : ''}`}
                    >
                        <img className={Styles.logoImage} src={(isActive(paths.loanPerformance.module) || path?.includes('loan-performance')) ? loanPerfActive : loanPerfNormal} alt="logo" />
                        Loan Performance
                        <Show when={isOpen.loanPerformance}>
                            <IoIosArrowUp size={15} />
                        </Show>
                        <Show when={!isOpen.loanPerformance}>
                            <IoIosArrowDown size={15} />
                        </Show>
                    </div>
                    <div
                        style={{ display: isOpen.loanPerformance ? 'block' : 'none' }}
                        className={Styles.subOptions}
                    >
                        <span
                            onClick={() => { switchModule('loan-performance'); setCurrentTab(1); }}
                            className={`${Styles.options} ${isActive(paths.loanPerformance.module) ? Styles.activeOption : ''}`}
                            data-testid='Loan_Performance_T1-1'
                        >
                            <img className={Styles.logoImage} src={isActive(paths.loanPerformance.module) ? trymeActive : trymeNormal} alt="logo" />
                            Try Me!
                        </span>
                        <span
                            onClick={() => handleAnalyzeNavigate('/loan-performance')}
                            className={`${Styles.options} ${isActive(paths.loanPerformance.analyze) ? Styles.activeOption : ''}`}
                            data-testid='Loan_Performance_T1-2'
                        >
                            <img className={Styles.logoImage} src={isActive(paths.loanPerformance.analyze) ? analyzeActive : analyzeNormal} alt="logo" />
                            Analyze
                        </span>
                        <span
                            onClick={() => handleQueries('/loan-performance')}
                            className={`${Styles.options} ${isActive(paths.loanPerformance.queries) ? Styles.activeOption : ''}`}
                            data-testid='Loan_Performance_T1-3'
                        >
                            <img className={Styles.logoImage} src={isActive(paths.loanPerformance.queries) ? queriesActive : queriesNormal} alt="logo" />
                            Queries
                        </span>
                    </div>
                </div>
                <div className={Styles.wrapperTab}>
                    <div
                        onClick={() => { toggleSection('customerService') }}
                        data-testid='Customer_Service'
                        className={`${Styles.sidebarItem} ${(isActive(paths.customerService.module) || path?.includes('customer-service')) ? Styles.activeSidebarItem : ''}`}
                    >
                        <img className={Styles.logoImage} src={(isActive(paths.customerService.module) || path?.includes('customer-service')) ? customerServiceActive : customerServiceNormal} alt="logo" />
                        Customer Service
                        <Show when={isOpen.customerService}>
                            <IoIosArrowUp size={15} />
                        </Show>
                        <Show when={!isOpen.customerService}>
                            <IoIosArrowDown size={15} />
                        </Show>
                    </div>
                    <div
                        style={{ display: isOpen.customerService ? 'block' : 'none' }}
                        className={Styles.subOptions}
                    >
                        <span
                            onClick={() => { switchModule('customer-service'); setCurrentTab(2); }}
                            className={`${Styles.options} ${isActive(paths.customerService.module) ? Styles.activeOption : ''}`}
                            data-testid='Loan_Performance_T2-1'
                        >
                            <img className={Styles.logoImage} src={isActive(paths.customerService.module) ? trymeActive : trymeNormal} alt="logo" />
                            Try Me!
                        </span>
                        <span
                            onClick={() => handleAnalyzeNavigate('/customer-service')}
                            className={`${Styles.options} ${isActive(paths.customerService.analyze) ? Styles.activeOption : ''}`}
                            data-testid='Loan_Performance_T2-2'
                        >
                            <img className={Styles.logoImage} src={isActive(paths.customerService.analyze) ? analyzeActive : analyzeNormal} alt="logo" />
                            Analyze
                        </span>
                        <span
                            onClick={() => handleQueries('/customer-service')}
                            className={`${Styles.options} ${isActive(paths.customerService.queries) ? Styles.activeOption : ''}`}
                            data-testid='Loan_Performance_T2-3'
                        >
                            <img className={Styles.logoImage} src={isActive(paths.customerService.queries) ? queriesActive : queriesNormal} alt="logo" />
                            Queries
                        </span>
                    </div>
                </div>
                <div className={Styles.wrapperTab}>
                    <div
                        onClick={() => toggleSection('bankRecol')}
                        data-testid='Bank_Reconciliation'
                        className={`${Styles.sidebarItem} ${(isActive(paths.bankRecol.module) || path?.includes('bank-reconciliation')) ? Styles.activeSidebarItem : ''}`}
                    >
                        <img className={Styles.logoImage} src={(isActive(paths.bankRecol.module) || path?.includes('bank-reconciliation')) ? bankRecolActive : bankRecolNormal} alt="logo" />
                        Bank Reconciliation
                        <Show when={isOpen.bankRecol}>
                            <IoIosArrowUp size={15} />
                        </Show>
                        <Show when={!isOpen.bankRecol}>
                            <IoIosArrowDown size={15} />
                        </Show>
                    </div>
                    <div
                        style={{ display: isOpen.bankRecol ? 'block' : 'none' }}
                        className={Styles.subOptions}
                    >
                        <span
                            onClick={() => { switchModule('bank-reconciliation'); setCurrentTab(3); }}
                            className={`${Styles.options} ${isActive(paths.bankRecol.module) ? Styles.activeOption : ''}`}
                            data-testid='Loan_Performance_T3-1'
                        >
                            <img className={Styles.logoImage} src={isActive(paths.bankRecol.module) ? trymeActive : trymeNormal} alt="logo" />
                            Try Me!
                        </span>
                        <span
                            onClick={() => handleAnalyzeNavigate('/bank-reconciliation')}
                            className={`${Styles.options} ${isActive(paths.bankRecol.analyze) ? Styles.activeOption : ''}`}
                            data-testid='Loan_Performance_T3-2'
                        >
                            <img className={Styles.logoImage} src={isActive(paths.bankRecol.analyze) ? analyzeActive : analyzeNormal} alt="logo" />
                            Analyze
                        </span>
                        <span
                            onClick={() => handleQueries('/bank-reconciliation')}
                            className={`${Styles.options} ${isActive(paths.bankRecol.queries) ? Styles.activeOption : ''}`}
                            data-testid='Loan_Performance_T3-3'
                        >
                            <img className={Styles.logoImage} src={isActive(paths.bankRecol.queries) ? queriesActive : queriesNormal} alt="logo" />
                            Queries
                        </span>
                    </div>
                </div>
                <Show when={decryptedRole === "admin"} >
                    <div className={Styles.wrapperTab}>
                        <div
                            onClick={() => navigate('/main/admin/users')}
                            className={`${Styles.sidebarItem} ${(path?.includes('admin')) ? Styles.activeSidebarItem : ''}`}
                        >
                            <img className={Styles.logoImage} src={(path?.includes('admin')) ? adminIcon : adminIcon} alt="logo" />
                            <p className={Styles['module-name']}>
                                History
                            </p>
                            <span style={{ visibility: "hidden" }}>
                                <IoIosArrowDown size={15} />
                            </span>
                        </div>
                    </div>
                </Show>
            </div> */}
            <div className={Styles['sidebar-history-main']}>
                {
                    types?.map((item) => {
                        return (
                            <>
                                <HistoryTab historyName={item} />
                            </>
                        )
                    })
                }
            </div>

            <div className={Styles['sidebar-acitveTab-info']}>
                <div>
                    <img src={activetabICon} alt="" />
                </div>
                <div className={Styles['sidebar-acitveTab-subinfo']}>
                    <div><p className={Styles['sidebar-acitveTab-subinfo1']}>Current Dataset</p></div>
                    <div><p className={Styles['sidebar-acitveTab-subinfo2']}>{dataSetName}</p></div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
