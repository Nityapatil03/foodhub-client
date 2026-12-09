import { useContext } from 'react';
import SiteContext from '../context/siteContextInstance';

export default function useSite() {
    return useContext(SiteContext);
}

