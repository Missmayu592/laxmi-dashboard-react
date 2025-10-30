import React, { useContext, useEffect, useState } from "react";
import styles from "./Favorites.module.css";
import { fetchApi } from "../../shared/services/http/HttpMethod";
import { url } from "../../environments/api_urls";
import { GoStar, GoStarFill } from "react-icons/go";
import Show from "../../shared/components/show/Show";
import BreadcrumbHeader from "../../shared/breadcrumb/BreadcrumbHeader";
import { FcSearch } from "react-icons/fc";
import searchIcon from "../../assets/svgs/searchIcon.svg"
import { contextData } from "../../contexts/MainContext";
import { useNavigate } from "react-router-dom";
import Loader from "../../shared/components/loader/Loader";

export const getFavorites = async ({ empId, setIsLoading, setFavList, setFilteredFavList }) => {

    console.log("Fetching favorites for:", empId);
    try {
        setIsLoading(true);
        const username = sessionStorage.getItem("userName")
        const favouriteRespo = await fetchApi(
            "POST",
            url.favorites.favorite_chat,
            // sessionStorage.getItem("token"),
            false,
            { username: username }
        );

        console.log("favouriteRespo", favouriteRespo);

        if (Array.isArray(favouriteRespo)) {
            setIsLoading(false);
            // const tabId = parseInt(sessionStorage.getItem("tabId"), 10); // Convert to number
            // const filteredData = favouriteRespo.filter(item => item.tab_id === tabId);
            setFilteredFavList(favouriteRespo);
            console.log("filteredFavList->", favouriteRespo)
        } else {
            setIsLoading(false);
            setFavList([]);
            setFilteredFavList([]);
        }
        setIsLoading(false)
    } catch (error) {
        setIsLoading(false);
        console.error("Error fetching favorites:", error);
        setFavList([]);
        setFilteredFavList([]);
    }
};




export const handleSearch = ({ value, favList, setFilteredFavList, setSearchQuery }) => {
    const query = value.toLowerCase();
    setSearchQuery(query);

    if (query.trim() === "") {
        setFilteredFavList(favList);
    } else {
        setFilteredFavList(
            favList.filter((item) =>
                item.chat_question.toLowerCase().includes(query)
            )
        );
    }
};

export const handleClickFavourite = async ({
    item,
    fetchApi,
    url,
    token,
    setIsFavorite,
    getFavorites,
    empId,
    setIsLoading,
    setFavList,
    setFilteredFavList,
}) => {
    try {

        setIsLoading(true);

        console.log("Sending favourite body:", {
            chat_history_id: item,
        });

        const response = await fetchApi("POST", url.prompt.favourite, token, {
            "ChatHistory_id": item?.ChatHistory_id,
        });

        console.log("Favourite API Response:", response);

        setIsLoading(false);
        setIsFavorite((prev) => !prev);
        getFavorites({ empId, setIsLoading, setFavList, setFilteredFavList });
    } catch (error) {
        setIsLoading(false);
        console.error("Error updating favorite:", error);
    }
};



export const getBackPathFromHash = (hash, currentPaths, navigateToPaths) => {
    const cleanHash = hash.replace("#", ""); // Remove '#' from hash

    const pathMapping = currentPaths.reduce((acc, path, index) => {
        acc[path] = navigateToPaths[index];
        return acc;
    }, {});

    return pathMapping[cleanHash] || "/default-path";
};


export const currentBackPath = () => {
    const currentTab = Number(sessionStorage.getItem("tabId"))
    console.log("CurrentTab->",currentTab)
    switch (currentTab) {
        case 1:
            return "/main/prompt/loan-performance";
        case 2:
            return "/main/prompt/customer-service";
        case 3:
            return "/main/prompt/bank-reconciliation";
        default:
            return undefined; // Explicitly returning undefined for better test clarity
    }
};

const Favorites = () => {
    const empId = sessionStorage.getItem("user_id");
    const [favList, setFavList] = useState([]);
    const [filteredFavList, setFilteredFavList] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isFavorite, setIsFavorite] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    // const { setViewData } = useContext(contextData);

    const navigate = useNavigate();
    useEffect(() => {
    }, [favList, isFavorite]);


    const currentPaths = [
        "/main/loan-performance/Favorites",
        "/main/customer-service/Favorites",
        "/main/bank-reconciliation/Favorites",
    ];

    const navigateToPaths = [
        "/main/prompt/loan-performance",
        "/main/prompt/customer-service",
        "/main/prompt/bank-reconciliation"
    ];

    const backPath = getBackPathFromHash(window.location.hash, currentPaths, navigateToPaths);

    useEffect(() => {
        // if (empId) {
        getFavorites({ empId, setIsLoading, setFavList, setFilteredFavList });
        // }
    }, []);


    const handleClickFavouriteView = (item) => {
        navigate("/main/Favorites/viewdata", { state: { item, from: "favorites" } });
    }


    return (
        <div className={styles["main-container"]}>
            <div className={styles["backWrapper"]}>
                <div className={styles["breadcrums"]}>
                    <button style={{ all: 'unset', cursor: 'pointer', width: '130px', color: '#9A9A9A' }} onClick={() => navigate(currentBackPath())}>Favorites &gt; Users</button>
                    <h1 style={{ fontSize: "18px", marginBottom: "3px" }}>Favorites</h1>
                </div>
            </div>
            <div className={styles.container}>
                <div className={styles.searchBar}>
                    <img style={{ width: "20px" }} src={searchIcon} alt="" />
                    <input
                        type="text"
                        placeholder="Search"
                        className={styles.searchInput}
                        value={searchQuery}
                        onChange={(e) =>
                            handleSearch({
                                value: e.target.value,
                                favList,
                                setFilteredFavList,
                                setSearchQuery,
                            })
                        }
                    />
                </div>

                <div className={styles.list}>
                    {filteredFavList.length > 0 ? (
                        filteredFavList.map((item) => (
                            <div key={item.chat_question} className={styles.listItem} >
                                <p className={styles.queryText} onClick={() => handleClickFavouriteView(item)}>{item.question}</p>
                                <span className={styles.date}>{item.date}</span>

                                <Show when={item.isFavorite}>
                                    <span className={styles.favoriteIcon}>
                                        <GoStar />
                                    </span>
                                </Show>
                                <Show when={!item.isFavorite}>
                                    <span
                                        onClick={() =>
                                            handleClickFavourite({
                                                item,
                                                fetchApi,
                                                url,
                                                token: sessionStorage.getItem("token"),
                                                setIsFavorite,
                                                getFavorites,
                                                empId, setIsLoading, setFavList, setFilteredFavList
                                            })
                                        }
                                        className={styles.favoriteIcon}
                                    >
                                        <GoStarFill />
                                    </span>
                                </Show>
                            </div>
                        ))
                    ) : (
                        <p className={styles.noResults}>No Data Available</p>
                    )}
                </div>

            </div>
            <Loader loading={isLoading} />

        </div>
    );
};

export default Favorites;
