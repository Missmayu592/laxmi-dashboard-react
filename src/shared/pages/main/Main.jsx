import React, { useEffect } from 'react'
import Styles from './Main.module.css';
// import Header from '../../components/header/Header';
import Footer from '../../components/footer/Footer';
import { Navigate, Route, Routes, useNavigate} from 'react-router-dom';
import PromptScreen from '../../../features/prompt_screen/PromptScreen';
// import AOS from 'aos';
import 'aos/dist/aos.css';
import Sidebar from '../../components/sidebar/Sidebar';
import Analyze from '../../../features/analyze/Analyze';
import Queries from '../../../features/queries/Queries';
import Users from '../../../features/admin/users/Users';
import UserActivity from '../../../features/admin/user_activity/UserActivity';
import FeatureBar from '../../components/feature_bar/FeatureBar';
import Favorites from '../../../features/favorites/Favorites';
import FavouriteView from '../../components/favouriteview/FavouriteView';
import ChatHistory from '../../chat_history/ChatHistory';
import DefaultPrompts from '../../../features/prompt_screen/pages/prompt_tab/default_prompts/DefaultPrompts';
import Activity from '../../../features/activity/Activity';
import Aos from 'aos';

const Main = () => {
    const navigate = useNavigate();
    useEffect(() => {
        Aos.init();
        const token = sessionStorage.getItem('userId');
        if (!token) {
            navigate('/login');
        }
        const wellComeModals = {
            lp: sessionStorage.getItem('loan-performance'),
            cs: sessionStorage.getItem('customer-service'),
            br: sessionStorage.getItem('bank-reconciliation')
        }
        if (!wellComeModals.lp && !wellComeModals.cs && !wellComeModals.br) {
            sessionStorage.setItem('loan-performance', 'opened')
            sessionStorage.setItem('customer-service', 'opened')
            sessionStorage.setItem('bank-reconciliation', 'opened')
        }
    }, [])
    return (
        <div className={Styles['main-container']}>
            {/* <Header /> */}
            <div className={Styles['layout']}>
                <Sidebar />
                 <FeatureBar />
                <div className={Styles['content-main-container']}>
                    <Routes>
                        <Route path="/" element={<Navigate to={"/main/prompt"} />} />
                        {/* <Route path="/dashboard" element={<Dashboard />} /> */}
                        <Route path="/prompt/*" element={<PromptScreen />} />
                        <Route path='/loan-performance/Analyze' element={<Analyze />} />
                        <Route path='/loan-performance/Queries' element={<Queries />} />
                        <Route path='/customer-service/Analyze' element={<Analyze />} />
                        <Route path='/customer-service/Queries' element={<Queries />} />
                        <Route path='/bank-reconciliation/Analyze' element={<Analyze />} />
                        <Route path='/bank-reconciliation/Queries' element={<Queries />} />
                        <Route path="/admin/users" element={<Users />} />
                        <Route path="/admin/user-activity" element={<UserActivity />} />
                        <Route path='/loan-performance/Favorites' element={<Favorites />} />
                        <Route path='/customer-service/Favorites' element={<Favorites />} />
                        <Route path='/bank-reconciliation/Favorites' element={<Favorites />} />
                        <Route path='/Favorites/viewdata' element={<FavouriteView />} />
                        <Route path='/ChatHistory' element={<ChatHistory />} />
                        <Route path='/Defaultcharts' element={<DefaultPrompts />} />
                        <Route path='/loan-performance/Activity' element={<Activity />} />
                        <Route path='/customer-service/Activity' element={<Activity/>} />
                        <Route path='/bank-reconciliation/Activity' element={<Activity />} />


                    </Routes>
                    {/* <Footer /> */}
                </div>
            </div>
        </div>
    )
}

export default Main;
