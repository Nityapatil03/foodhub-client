import { useContext } from 'react';
import AuthContext from '../context/authContextInstance';

export default function useAuth() {
    return useContext(AuthContext);
}

