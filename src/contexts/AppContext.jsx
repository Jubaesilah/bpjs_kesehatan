import { createContext, useContext, useReducer, useEffect } from 'react';
import { authService } from '../services/api';

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  token: null,
  authChecked: false
};

// Action types
const ACTIONS = {
  LOGIN_START: 'LOGIN_START',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGIN_FAILURE: 'LOGIN_FAILURE',
  LOGOUT: 'LOGOUT',
  SET_LOADING: 'SET_LOADING',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.LOGIN_START:
      return {
        ...state,
        isLoading: true,
        error: null
      };
    
    case ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        isLoading: false,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        error: null
      };
    
    case ACTIONS.LOGIN_FAILURE:
      return {
        ...state,
        isLoading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: action.payload
      };
    
    case ACTIONS.LOGOUT:
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        token: null,
        error: null
      };
    
    case ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };
    
    case ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    
    case 'AUTH_CHECKED':
      return {
        ...state,
        authChecked: true
      };
    
    default:
      return state;
  }
};

// Create context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check authentication on app load
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('bpjs_token');
      const userStr = localStorage.getItem('bpjs_user');
      
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          dispatch({
            type: ACTIONS.LOGIN_SUCCESS,
            payload: { user, token }
          });
        } catch (error) {
          // Invalid stored data, clear it
          localStorage.removeItem('bpjs_token');
          localStorage.removeItem('bpjs_user');
          localStorage.removeItem('bpjs_authenticated');
        }
      }
      // mark that we have completed the auth check
      dispatch({ type: 'AUTH_CHECKED' });
    };

    checkAuth();
  }, []);

  // Login function
  const login = async (emailOrPhone, password) => {
    dispatch({ type: ACTIONS.LOGIN_START });
    
    try {
      const response = await authService.login(emailOrPhone, password);
      
      const user = {
        username: response.username,
        role: response.role,
        email: response.email,
        phoneNumber: response.phoneNumber
      };

      // Store in localStorage
      localStorage.setItem('bpjs_token', response.token);
      localStorage.setItem('bpjs_user', JSON.stringify(user));
      localStorage.setItem('bpjs_authenticated', 'true');

      dispatch({
        type: ACTIONS.LOGIN_SUCCESS,
        payload: { user, token: response.token }
      });

      return { success: true };
    } catch (error) {
      dispatch({
        type: ACTIONS.LOGIN_FAILURE,
        payload: error.message
      });
      return { success: false, error: error.message };
    }
  };

  // Register function
  const register = async (userData) => {
    dispatch({ type: ACTIONS.SET_LOADING, payload: true });
    
    try {
      const response = await authService.register(userData);
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
      return { success: true, data: response };
    } catch (error) {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false });
      return { success: false, error: error.message };
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('bpjs_token');
    localStorage.removeItem('bpjs_user');
    localStorage.removeItem('bpjs_authenticated');
    
    dispatch({ type: ACTIONS.LOGOUT });
  };

  // Clear error function
  const clearError = () => {
    dispatch({ type: ACTIONS.CLEAR_ERROR });
  };

  // Test API connection
  const testApi = async () => {
    try {
      const response = await authService.test();
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const value = {
    ...state,
    login,
    register,
    logout,
    clearError,
    testApi
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;
