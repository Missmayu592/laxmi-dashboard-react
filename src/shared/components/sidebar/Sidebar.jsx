
import React, { useContext, useEffect, useState } from 'react';
import Styles from './Sidebar.module.css';
import { IoIosArrowDown, IoIosArrowDropdownCircle, IoIosArrowDropupCircle, IoIosArrowUp } from 'react-icons/io';
import { contextData } from '../../../contexts/MainContext';
import { useLocation, useNavigate } from 'react-router-dom';
import Show from '../show/Show';
import { decryptData } from '../../Encryptions/EncryptDecrypt';
import { fetchApi } from '../../services/http/HttpMethod';
import { url } from '../../../environments/api_urls';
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


export const fetchHistory = async (fetchApi, url, tabId, setHistory) => {
    const token = sessionStorage.getItem('token');
    const emp = sessionStorage.getItem("userId");
    const username = sessionStorage.getItem("userName")
    const bodytoSend = {
        "dataset_id": tabId,
        "username": username
    };
    try {
        const response = await fetchApi("POST", url?.history.getpastHistory, token, bodytoSend);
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
    // console.log("item from history", item);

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


    // const [history, setHistory] = useState({})
    const { fetchLeftHistory, setCurrentTab, currentTab, setAnalyzePrompt, answers, setAnswers, setFetchLeftHistory ,history,setHistory} = useContext(contextData);
    const location = useLocation();
    const path = location?.pathname;
    // setCurrentTab(currentTab)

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
        fetchHistory(fetchApi, url, tabId, setHistory);
    }, [fetchLeftHistory]);


 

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

     useEffect(() => {
        fetchHistory(fetchApi, url, tabId, setHistory);
    }, [fetchLeftHistory , tabId]);

    const HistoryTab = ({ historyName }) => {
        console.log("History->",history[historyName])

        return (
            <div className={' '} >
                <Show when={history[historyName]?.length > 0}>

                    <p className={Styles['history-name']}>{past[historyName]}</p>
                    {/* <div className={Styles["past-history-list-container"]}> */}
                    <div className={`${Styles["past-history-list-container"]} ${expanded[historyName] ? Styles.expanded : ""}`}
                    >
                        {history[historyName]?.slice(0, expanded[historyName] ? history[historyName].length : 3).map((item, index) => {
                            return (
                                <p
                                    key={item?.id || `${historyName}-${index}`}
                                    onClick={() => handleHistoryView(item?.chats, navigate, allPaths, path)}
                                    className={Styles["question"]}
                                    title={item?.panel_chat_question}
                                >
                                    {item?.panel_chat_question}
                                </p>
                            );
                        })
                        }

                        {history[historyName].length > 3 && (
                            <button
                                className={Styles['sidebar-viewMore']}
                                onClick={() => toggleExpand(historyName)}
                            >
                                {expanded[historyName] ? 'View Less' : 'View More'}
                            </button>
                        )}
                    </div>
                </Show>
            </div>
        )
    }


    const firstName = sessionStorage.getItem("firstName");
    const lastName = sessionStorage.getItem("lastName");


    // const userName = sessionStorage.getItem("user_name")

    // const nameParts = userName?.split(' ');


    // const firstName = nameParts?.[0] || "";
    // const lastNameInitial = nameParts?.[1]?.charAt(0)?.toUpperCase() || "";


    // const Name = `${firstName} ${lastNameInitial}.`

    return (
        <div className={Styles.sidebar}>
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
                            <div className={Styles['sidebar-username']}>{` ${firstName} ${lastName} `}</div>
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

 
            <div className={Styles['sidebar-history-main']}>
                {Object.keys(history).map((historyName) => (
                    <HistoryTab key={historyName} historyName={historyName} />
                ))}
            </div>

            {/* <div className={Styles['sidebar-acitveTab-info']}>
                <div>
                    <img src={activetabICon} alt="" />
                </div>
                <div className={Styles['sidebar-acitveTab-subinfo']}>
                    <div><p className={Styles['sidebar-acitveTab-subinfo1']}>Current Dataset</p></div>
                    <div><p className={Styles['sidebar-acitveTab-subinfo2']}>{dataSetName}</p></div>
                </div>
            </div> */}
        </div>
    );
};

export default Sidebar;
