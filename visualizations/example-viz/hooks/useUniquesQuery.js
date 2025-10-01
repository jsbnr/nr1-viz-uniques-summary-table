import { useState, useEffect, useContext } from "react";
import { NerdGraphQuery, PlatformStateContext } from "nr1";

import { nerdGraphQuery } from "./utils/queries";

const FETCH_INTERVAL_DEFAULT = 300; // fetch interval in s - 5 minutes

export const useUniquesQuery = (accountId, query, ignorePicker = false, fetchInterval = FETCH_INTERVAL_DEFAULT, defaultSince = "") => {
  const { timeRange } = useContext(PlatformStateContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdateStamp, setLastUpdateStamp] = useState(0);

  useEffect(() => {
    if (!query || query === null || query === undefined) {
      console.log("Query is required to fetch data.");
      setData([]);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      
      const nrql = nerdGraphQuery(query, timeRange, defaultSince, ignorePicker);
      const variables = { id: parseInt(accountId, 10) };

      try {
        const response = await NerdGraphQuery.query({ query: nrql, variables });
        
        // For uniques() queries, the response structure is:
        // data.actor.account.result.results (array of objects)
        const results = response?.data?.actor?.account?.result?.results;
        
        if (results && Array.isArray(results)) {
          setData(results);
          setLastUpdateStamp(Date.now());
        } else {
          setData([]);
        }
        setLoading(false);
      } catch (error) {
        console.error("Error fetching uniques data:", error);
        setError(error);
        setLoading(false);
      }
    };

    fetchData();

    if (fetchInterval < 1) {
      console.log(
        `Fetch interval less than 1 second is not allowed. Setting to default: ${FETCH_INTERVAL_DEFAULT}s.`,
      );
      return;
    }

    const fetchIntervalms = (fetchInterval || FETCH_INTERVAL_DEFAULT) * 1000;
    const intervalId = setInterval(fetchData, fetchIntervalms);

    return () => clearInterval(intervalId);
  }, [query, accountId, timeRange, fetchInterval, ignorePicker, defaultSince]);

  return { data, loading, error, lastUpdateStamp };
};
