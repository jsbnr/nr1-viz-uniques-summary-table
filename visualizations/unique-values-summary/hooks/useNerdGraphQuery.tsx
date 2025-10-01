import { useState, useEffect, useContext } from "react";
import { NerdGraphQuery, PlatformStateContext } from "nr1";

import { nerdGraphQuery } from "./utils/queries";

const FETCH_INTERVAL_DEFAULT = 300; // fetch interval in s - 5 minutes

interface QueryConfig {
  ignorePicker?: boolean;
  refreshInterval?: number;
  defaultSince?: string;
}

export const useNerdGraphQuery = (
  accountId: string, 
  query: string, 
  config: QueryConfig = {}
) => {
  const { 
    ignorePicker = false, 
    refreshInterval = FETCH_INTERVAL_DEFAULT, 
    defaultSince = "" 
  } = config;
  const { timeRange } = useContext(PlatformStateContext);
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);
  const [lastUpdateStamp, setLastUpdateStamp] = useState(0);

  useEffect(() => {
    if (!query || query === null || query === undefined) {
      console.log("Query is required to fetch data.");
      setData([]);
      return;
    }

    const fetchData = async () => {
      const nrql = nerdGraphQuery(query, timeRange, defaultSince, ignorePicker);
      const variables = { id: parseInt(accountId, 10) };

      try {
        const response = await NerdGraphQuery.query({ query: nrql, variables });
        
        // Check for GraphQL errors in the response
        if (response?.errors && response.errors.length > 0) {
          const errorMessage = response.errors[0].message;
          console.error("GraphQL error:", errorMessage);
          setError(new Error(errorMessage));
          setData([]);
          return;
        }
        
        const results = response?.data?.actor?.account?.result?.results;
        if (results && Array.isArray(results)) {
          setData(results);
          setLastUpdateStamp(Date.now());
        } else {
          setData([]);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setError(error);
      }
    };

    fetchData();

    if (refreshInterval < 1) {
      console.log(
        `Fetch interval less than 1 second is not allowed. Setting to default: ${FETCH_INTERVAL_DEFAULT}s.`,
      );
      return;
    }

    const fetchIntervalms = (refreshInterval || FETCH_INTERVAL_DEFAULT) * 1000;
    const intervalId = setInterval(fetchData, fetchIntervalms);

    return () => clearInterval(intervalId);
  }, [query, accountId, timeRange, refreshInterval, ignorePicker, defaultSince]);

  return { data, error, lastUpdateStamp };
};
