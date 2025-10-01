import React, { useState } from "react";
import { Spinner } from "nr1";

const UniquesTable = ({ data, loading, error, uniqueValuesColumnTitle, showCountColumn, maxUniqueValues, minUniqueCount }) => {
  const [expandedRows, setExpandedRows] = useState(new Set());

  const toggleRowExpansion = (itemId) => {
    const newExpandedRows = new Set(expandedRows);
    if (newExpandedRows.has(itemId)) {
      newExpandedRows.delete(itemId);
    } else {
      newExpandedRows.add(itemId);
    }
    setExpandedRows(newExpandedRows);
  };

  const renderUniqueValues = (item) => {
    if (!item.hasMore) {
      return item.truncatedUniqueValues.join(', ') || 'No unique values';
    }

    const isExpanded = expandedRows.has(item.id);
    const valuesToShow = isExpanded ? item.allUniqueValues : item.truncatedUniqueValues;
    const valuesText = valuesToShow.join(', ') || 'No unique values';

    return (
      <div>
        <span>{valuesText}</span>
        {!isExpanded && (
          <span
            style={{
              color: '#007e8a',
              cursor: 'pointer',
              textDecoration: 'underline',
              marginLeft: '4px'
            }}
            onClick={() => toggleRowExpansion(item.id)}
          >
            ... {item.remainingCount} more
          </span>
        )}
        {isExpanded && (
          <span
            style={{
              color: '#007e8a',
              cursor: 'pointer',
              textDecoration: 'underline',
              marginLeft: '4px'
            }}
            onClick={() => toggleRowExpansion(item.id)}
          >
            (show less)
          </span>
        )}
      </div>
    );
  };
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
    
    // Sort unique values alphabetically before processing
    const sortedUniqueValues = [...uniqueValues].sort();
    
    // Determine the effective max unique values:
    // - Use 10 as default when maxUniqueValues is undefined, null, or empty string
    // - Use 0 (no limit) only when explicitly set to 0
    // - Use the provided value for any positive number
    const effectiveMaxUniqueValues = (maxUniqueValues === undefined || maxUniqueValues === null || maxUniqueValues === '') ? 10 : maxUniqueValues;
    
    // Determine if truncation is needed
    const hasMore = effectiveMaxUniqueValues > 0 && sortedUniqueValues.length > effectiveMaxUniqueValues;
    const truncatedValues = hasMore ? sortedUniqueValues.slice(0, effectiveMaxUniqueValues) : sortedUniqueValues;
    
    return {
      id: index,
      facetName: facetValue,
      count: uniqueValues.length,
      allUniqueValues: sortedUniqueValues,
      truncatedUniqueValues: truncatedValues,
      hasMore: hasMore,
      remainingCount: hasMore ? sortedUniqueValues.length - effectiveMaxUniqueValues : 0
    };
  });

  // Determine the effective minimum unique count:
  // - Use 1 as default when minUniqueCount is undefined, null, or empty string
  // - Use the provided value for any number (including 0)
  const effectiveMinUniqueCount = (minUniqueCount === undefined || minUniqueCount === null || minUniqueCount === '') ? 1 : minUniqueCount;
  
  // Filter out rows based on minimum unique count threshold and sort by count (largest first)
  const filteredTableData = tableData.filter(item => item.count >= effectiveMinUniqueCount);
  const sortedTableData = [...filteredTableData].sort((a, b) => b.count - a.count);

  // Determine the facet field name for the header
  const firstItem = data[0] || {};
  const facetFieldName = Object.keys(firstItem).find(key => key !== 'facet' && !key.startsWith('uniques.')) || 'Facet';
  
  // Use custom column title or default to "Unique Values"
  const columnTitle = uniqueValuesColumnTitle || 'Unique Values';
  
  // Determine if count column should be shown:
  // - Show by default when showCountColumn is undefined, null, or empty
  // - Hide only when explicitly set to false
  const shouldShowCountColumn = showCountColumn !== false;

  return (
    <div style={{ padding: '16px', height: '100%' }}>
      <div style={{ marginBottom: '16px' }}>
        <h3 style={{ margin: '0 0 8px 0', color: '#333' }}>
          Unique Values by {facetFieldName}
        </h3>
        <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
          Showing {sortedTableData.length} facet{sortedTableData.length !== 1 ? 's' : ''}
          {effectiveMinUniqueCount > 1 && (
            <span> with at least {effectiveMinUniqueCount} unique value{effectiveMinUniqueCount !== 1 ? 's' : ''}</span>
          )}
        </p>
      </div>

      <div style={{ 
        border: '1px solid #e1e5e9', 
        borderRadius: '4px', 
        overflow: 'hidden',
        backgroundColor: 'white'
      }}>
        {/* Custom Table Header */}
        <div style={{
          display: 'flex',
          backgroundColor: '#f8f9fa',
          borderBottom: '1px solid #e1e5e9',
          fontWeight: '600',
          fontSize: '14px',
          color: '#495057'
        }}>
          <div style={{ 
            flex: '1', 
            padding: '12px 16px', 
            borderRight: '1px solid #e1e5e9' 
          }}>
            {facetFieldName}
          </div>
          {shouldShowCountColumn && (
            <div style={{ 
              flex: '0 0 100px', 
              padding: '12px 16px', 
              borderRight: '1px solid #e1e5e9' 
            }}>
              Count
            </div>
          )}
          <div style={{ 
            flex: '2', 
            padding: '12px 16px' 
          }}>
            {columnTitle}
          </div>
        </div>

        {/* Custom Table Body */}
        {sortedTableData.map((item, index) => (
          <div 
            key={item.id}
            style={{
              display: 'flex',
              borderBottom: index < sortedTableData.length - 1 ? '1px solid #e1e5e9' : 'none',
              backgroundColor: index % 2 === 0 ? 'white' : '#f8f9fa',
              minHeight: '44px',
              alignItems: 'flex-start'
            }}
          >
            <div style={{ 
              flex: '1', 
              padding: '12px 16px', 
              borderRight: '1px solid #e1e5e9',
              fontSize: '14px',
              color: '#495057'
            }}>
              {item.facetName}
            </div>
            {shouldShowCountColumn && (
              <div style={{ 
                flex: '0 0 100px', 
                padding: '12px 16px', 
                borderRight: '1px solid #e1e5e9',
                fontSize: '14px',
                color: '#495057'
              }}>
                {item.count}
              </div>
            )}
            <div style={{ 
              flex: '2', 
              padding: '12px 16px',
              fontSize: '14px',
              color: '#495057',
              wordBreak: 'break-word',
              lineHeight: '1.4'
            }}>
              {renderUniqueValues(item)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UniquesTable;
