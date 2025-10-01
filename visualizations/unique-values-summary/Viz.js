import React from "react";
import { AutoSizer } from "nr1";

import EmptyState from "./components/EmptyState";
import UniquesTable from "./components/UniquesTable";
import { useUniquesQuery } from "./hooks/useUniquesQuery";

const Viz = ({ accountId, query, uniqueValuesColumnTitle, hideCountColumn, maxUniqueValues, minUniqueCount }) => {
  // return empty state if no query or account ID
  if (!query || !accountId) {
    return (
      <AutoSizer>
        {({ width, height }) => (
          <div 
            className="viz-empty-state-container"
            style={{ 
              width: width - 8, 
              height: height - 50
            }}
          >
            <EmptyState />
          </div>
        )}
      </AutoSizer>
    );
  }

  const { data, loading, error } = useUniquesQuery(accountId, query);

  return (
    <AutoSizer>
      {({ width, height }) => {
        return (
          <div 
            className="viz-loaded-state-container"
            style={{ 
              width: width - 8, 
              height: height - 50
            }}
          >
            <UniquesTable 
              data={data} 
              loading={loading} 
              error={error}
              uniqueValuesColumnTitle={uniqueValuesColumnTitle}
              hideCountColumn={hideCountColumn}
              maxUniqueValues={maxUniqueValues}
              minUniqueCount={minUniqueCount}
            />
          </div>
        );
      }}
    </AutoSizer>
  );
};

export default Viz;
