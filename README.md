# Consolidate Uniques - New Relic Custom Visualization

A New Relic custom visualization that displays unique values from NRQL `uniques()` queries in a consolidated, easy-to-read table format.

## What It Does

This visualization takes NRQL queries that use the `uniques()` function with faceting and presents the results in a clean table format. Instead of showing raw query results, it consolidates unique values by facet and displays them in an organized way with optional count information.

**Example Use Case**: If you have a query like `SELECT uniques(userAgentName) FROM PageView FACET countryCode`, this visualization will show each country code with all the unique user agent names found in that country, along with how many unique values were found.

## Features

- **Consolidated Display**: Groups unique values by facet in a readable table format
- **Expandable Rows**: Long lists of unique values can be collapsed/expanded with "show more/less" functionality
- **Count Information**: Optional column showing the number of unique values per facet
- **Customizable**: Multiple configuration options to tailor the display to your needs
- **Filtering**: Ability to filter out rows with too few unique values
- **Sorting**: Results are sorted by count (highest first) for better data organization
- **Enhanced Error Handling**: Displays GraphQL errors and query issues with helpful error messages
- **Automatic Refresh**: Configurable refresh intervals for real-time data updates
- **Time Range Control**: Option to ignore platform time picker and use custom time ranges

## Configuration Options

### Required Settings

#### Account ID
- **Type**: Account ID selector
- **Description**: The New Relic account ID to query data from
- **Required**: Yes

#### NRQL Query
- **Type**: NRQL query builder
- **Description**: Your NRQL query using the `uniques()` function with a `FACET` clause
- **Required**: Yes
- **Example**: `SELECT uniques(userAgentName) FROM PageView FACET countryCode`
- **Note**: The query must use both `uniques()` and `FACET` for the visualization to work properly

### Optional Settings

#### Unique Values Column Title
- **Type**: Text input
- **Description**: Custom title for the column that displays unique values
- **Default**: "Unique Values"
- **Example**: "User Agents", "Error Messages", "URLs"

#### Hide Count Column
- **Type**: Boolean (checkbox)
- **Description**: Hide the column that shows the number of unique values per facet
- **Default**: false (count column is shown)
- **Use Case**: Enable this if you only want to see the unique values without count information

#### Max Unique Values
- **Type**: Number input
- **Description**: Maximum number of unique values to display before showing "... x more" link
- **Default**: 10
- **Special Values**:
  - `0`: No limit (show all unique values)
  - `> 0`: Show this many values, then provide expand/collapse functionality
- **Use Case**: Set to a lower number for cleaner display, or 0 to always show everything

#### Min Unique Count
- **Type**: Number input
- **Description**: Minimum number of unique values required for a row to be displayed
- **Default**: 1 (show all rows with at least 1 unique value)
- **Use Case**: Set to higher values to filter out facets with very few unique values, focusing on the most diverse data

#### Ignore Time Picker
- **Type**: Boolean (checkbox)
- **Description**: Ignore the platform time picker and use the default since clause instead
- **Default**: false (use platform time picker)
- **Use Case**: Enable this when you want to use a fixed time range regardless of the dashboard's time picker setting

#### Refresh Interval (seconds)
- **Type**: Number input
- **Description**: How often to refresh the data automatically
- **Default**: 300 (5 minutes)
- **Minimum**: 1 second
- **Use Case**: Set to lower values for more frequent updates, or higher values to reduce query load

#### Default Since Clause
- **Type**: Text input
- **Description**: Default time range to use when ignoring the time picker
- **Default**: Empty (uses platform time picker)
- **Format**: Must include SINCE/UNTIL keywords
- **Examples**: 
  - `SINCE 1 HOUR AGO`
  - `SINCE 1 DAY AGO`
  - `UNTIL 2 HOURS AGO`
- **Use Case**: Combine with "Ignore Time Picker" to set a fixed time range for the query

## Example Queries

Here are some example NRQL queries that work well with this visualization:

```sql
-- Unique user agents by country
SELECT uniques(userAgentName) FROM PageView FACET countryCode

-- Unique error messages by application
SELECT uniques(message) FROM TransactionError FACET appName

-- Unique URLs by referrer domain
SELECT uniques(request.uri) FROM PageView FACET referrerDomain

-- Unique database queries by service
SELECT uniques(databaseCallStatement) FROM Span FACET service.name
```

## Installation

1. Clone this repository
2. Run `npm install` to install dependencies
3. Use `nr1 nerdpack:serve` to start the development server
4. Navigate to New Relic One and add the visualization to your dashboard

## Development

This visualization is built using:
- React for the UI components
- New Relic One SDK for data fetching and platform integration
- Custom hooks for NRQL query handling
- Context providers for configuration management

### Project Structure

```
visualizations/unique-values-summary/
├── components/
│   ├── EmptyState.tsx          # Shown when no query/account configured
│   └── UniquesTable.js         # Main table component
├── hooks/
│   ├── useUniquesQuery.js      # Custom hook for data fetching
│   └── utils/                  # Query utilities
├── context/
│   └── VizPropsProvider.tsx    # Configuration context
├── Viz.js                      # Main visualization component
├── nr1.json                    # Visualization configuration
└── styles.scss                 # Custom styles
```

## Contributing

When making changes:
1. Test with various NRQL queries to ensure compatibility
2. Update this README if adding new configuration options
3. Follow the existing code style and patterns
4. Commit changes with descriptive messages
