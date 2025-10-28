import { useContext } from 'react'
import { themeContext } from '../../../contexts/ThemeContext';

const useTheme = () => {
    const { theme, toggleTheme } = useContext(themeContext);
    return { theme, toggleTheme }
}

export default useTheme;
