import React from 'react';
import Styles from './PromptScreen.module.css'
import { Navigate, Route, Routes, } from 'react-router-dom'
import PromptTab from './pages/prompt_tab/PromptTab';
import Users from '../admin/users/Users';
import UserActivity from '../admin/user_activity/UserActivity';
const PromptScreen = () => {
    

    return (
        <div className={Styles['main-container']}>
        
            <Routes>
                <Route path="/" element={<Navigate to={'/main/prompt'} />} />
                <Route path="/loan-performance" element={<PromptTab />} />
                {/* <Route path="/customer-service" element={<PromptTab />} />
                <Route path="/bank-reconciliation" element={<PromptTab />} /> */}
                
            </Routes>
        </div>
    )
}

export default PromptScreen
