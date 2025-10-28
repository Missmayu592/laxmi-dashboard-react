import moment from 'moment';

export const actBody = {
    "emp_id": sessionStorage.getItem("user_id"),
    "activity_type": null,
    "activity_timestamp": moment().format('DD-MM-YYYY HH:mm:ss'),
    // "activity_timestamp": new Date(),
    "chat_question": null,
    "chat_answer": null,
    "tab_id": sessionStorage.getItem('tab_id'),
    "chat_answer_json": null,
    "chat_query": null,
    "chat_history_id": null,
    "new_chat_id": null
}
