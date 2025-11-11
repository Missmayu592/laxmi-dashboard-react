import { getBaseUrl } from "./environment_constants";

const baseUrl = getBaseUrl("uat");

const url = {
    auth: {
        login: `${baseUrl}/login/`
    },
    logs: {
        logActivity: `${baseUrl}/user_sessions/`,
        getUsers: `${baseUrl}/users_activity/`,
         tableList: `${baseUrl}/tables/`,
         deleteDataSet :`${baseUrl}/delete_table/`
    },
      upload:{
        uploadDataset: `${baseUrl}/upload/`
    },
    prompt: {
         hitQuery: `${baseUrl}/get_llm_ans/id/`,
        // hitQuery: `${baseUrl}/get_llm_ans/`,
        favourite: `${baseUrl}/toggle_question/`,
        getDefaultCharts: `${baseUrl}/get_default_insights`,
        newChat: `${baseUrl}/new_chat/`,
        getAllQuestions: `${baseUrl}/get_all_questions/`,
        delete_question: `${baseUrl}/delete_question/`,
        update_question: `${baseUrl}/update_question/`
        
    },
    queries: {
        getRecentQuestions: `${baseUrl}/recent_question/`,
        getTrendingQuestions: `${baseUrl}/trending_questions/tab_id/`,
        addQuery: `${baseUrl}/add_question/`,
        getAllQueries: `${baseUrl}/get_all_questions/?tab_id=1`,
        editQuery: `${baseUrl}/update_question/`,
        deleteQuery: `${baseUrl}/delete_question/`
    },
    history: {
        getUserHistory: `${baseUrl}/users_activity/`,
        getpastHistory: `${baseUrl}/history_dividation/`
    },
    favorites: {
        favorite_chat: `${baseUrl}/favorite_chat/`
    },
    download: {
        downloadChart: `${baseUrl}/get_excel_blob_gpt/`
    },
    model: {
        select: `${baseUrl}/select_model/`
    }
}

export { url };