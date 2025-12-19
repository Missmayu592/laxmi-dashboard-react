import React from 'react';
import { createContext, useState, useEffect } from 'react';
import { fetchApi } from "../shared/services/http/HttpMethod";
import { url } from "../environments/api_urls";
export const contextData = createContext();

const MainContext = ({ children }) => {
    const dataToSend = {
        name: "data1",
        size: "size1",
    }

    const [currentTab, setCurrentTab] = useState(1)
    const [isLoggedOut, setIsLoggedOut] = useState(false);
    const [analyzePrompt, setAnalyzePrompt] = useState(false);
    const [fetchLeftHistory, setFetchLeftHistory] = useState(false);
    const [favouriteStars, setFavouriteStars] = useState({});
    const [analyzeData, setAnalyzedata] = useState({
        analyzeTab1: [],
        analyzeTab2: [],
        analyzeTab3: []
    });
    const [answers, setAnswers] = useState({
        answerTab1: [],
        answerTab2: [],
        answerTab3: []
    })
    const [history, setHistory] = useState({})
    const [loaderState, setLoaderState] = useState(false)

    const [filter, setFilter] = useState({
        openModuleFilter: false,
        openDateFilter: {
            start: false,
            end: false
        },
        module: { id: 0, name: "All" },
        dateFilter: {
            start: null,
            end: null
        }
    })
    const [favoriteList, setfavoriteList] = useState([])


    return (
        <contextData.Provider value={{ loaderState, setLoaderState, dataToSend, setCurrentTab, currentTab, setAnalyzePrompt, analyzePrompt, setAnalyzedata, analyzeData, setAnswers, answers, setIsLoggedOut, isLoggedOut, filter, setFilter, fetchLeftHistory, setFetchLeftHistory, setFavouriteStars, favouriteStars, setfavoriteList, favoriteList, history, setHistory }}>
            {children}
        </contextData.Provider>
    )
}

export default MainContext;