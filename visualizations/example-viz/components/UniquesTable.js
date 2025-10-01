import React from "react";
import { Table, TableHeader, TableHeaderCell, TableRow, TableRowCell, Spinner } from "nr1";

const UniquesTable = ({ data, loading, error, uniqueValuesColumnTitle, showCountColumn }) => {
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#d32f2f' }}>
        <h3>Error loading data</h3>
        <p>{error.message || 'An error occurred while fetching data'}</p>
      </div>
    );
  }

  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
        <h3>No data available</h3>
        <p>Make sure your NRQL query uses the uniques() function with a FACET clause.</p>
        <p>Example: <code>SELECT uniques(attribute) FACET facetField FROM EventType</code></p>
      </div>
    );
  }

  // Process the data to create table rows
  // The data structure is an array of objects like:
  // { facet: "store-cartservice", appName: "store-cartservice", "uniques.path": ["GetCart", "Check", ...] }
  const tableData = data.map((item, index) => {
    // Find the uniques field (it will be named like "uniques.fieldName")
    const uniquesKey = Object.keys(item).find(key => key.startsWith('uniques.'));
    const uniqueValues = item[uniquesKey] || [];
    const facetValue = item.facet || item[Object.keys(item).find(key => key !== uniquesKey && key !== 'facet')] || 'Unknown';
    
    // Sort unique values alphabetically before joining
    const sortedUniqueValues = [...uniqueValues].sort();
    
    return {
      id: index,
      facetName: facetValue,
      count: uniqueValues.length,
      uniqueValues: sortedUniqueValues.join(', ') || 'No unique values'
    };
  });

  // Sort table data by count (largest first)
  const sortedTableData = [...tableData].sort((a, b) => b.count - a.count);

  // Determine the facet field name for the header
  const firstItem = data[0] || {};
  const facetFieldName = Object.keys(firstItem).find(key => key !== 'facet' && !key.startsWith('uniques.')) || 'Facet';
  
  // Use custom column title or default to "Unique Values"
  const columnTitle = uniqueValuesColumnTitle || 'Unique Values';

  return (
    <div style={{ padding: '16px', height: '100%' }}>
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>
          Unique Values by {facetFieldName}
        </h3>
        <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
          Showing {tableData.length} facet{tableData.length !== 1 ? 's' : ''}
        </p>
      </div>

      <Table items={sortedTableData}>
        <TableHeader>
          <TableHeaderCell>{facetFieldName}</TableHeaderCell>
          {showCountColumn && (
            <TableHeaderCell>Count</TableHeaderCell>
          )}
          <TableHeaderCell>{columnTitle}</TableHeaderCell>
        </TableHeader>

        {({ item }) => (
          <TableRow>
            <TableRowCell>{item.facetName}</TableRowCell>
            {showCountColumn && (
              <TableRowCell>{item.count}</TableRowCell>
            )}
            <TableRowCell style={{ wordBreak: 'break-word' }}>
              {item.uniqueValues}
            </TableRowCell>
          </TableRow>
        )}
      </Table>
    </div>
  );
};

export default UniquesTable;
