import React from "react";
import { AutoSizer } from "nr1";

import EmptyState from "./components/EmptyState";
import UniquesTable from "./components/UniquesTable";
import { useUniquesQuery } from "./hooks/useUniquesQuery";

const Viz = ({ accountId, query, uniqueValuesColumnTitle, showCountColumn, maxUniqueValues, minUniqueCount }) => {
  // return empty state if no query or account ID
  if (!query || !accountId) {
    return <EmptyState />;
  }

  const { data, loading, error } = useUniquesQuery(accountId, query);

  return (
    <AutoSizer>
      {({ width, height }) => {
        return (
          <div style={{ width, height }}>
            <UniquesTable 
              data={data} 
              loading={loading} 
              error={error}
              uniqueValuesColumnTitle={uniqueValuesColumnTitle}
              showCountColumn={showCountColumn}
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
