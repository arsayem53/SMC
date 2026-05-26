"use client"

import React, { useState, useMemo } from "react";
import { Table, THead, TBody, TR, TH, TD } from "./Table";

interface Column<T> {
  key: string;
  header: string;
  accessor: (item: T) => any;
  sortable?: boolean;
  filterable?: boolean;
  render?: (value: any, item: T) => React.ReactNode;
}

interface EnhancedTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchable?: boolean;
  searchPlaceholder?: string;
  className?: string;
  emptyMessage?: string;
}

export function EnhancedTable<T extends Record<string, any>>({
  data,
  columns,
  searchable = true,
  searchPlaceholder = "Search...",
  className = "",
  emptyMessage = "No data available"
}: EnhancedTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc';
  } | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});

  // Filter data based on search term and filters
  const filteredData = useMemo(() => {
    let filtered = data;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        columns.some(column => {
          const value = column.accessor(item);
          return String(value).toLowerCase().includes(searchTerm.toLowerCase());
        })
      );
    }

    // Apply column filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        filtered = filtered.filter(item => {
          const column = columns.find(col => col.key === key);
          if (column) {
            const itemValue = column.accessor(item);
            return String(itemValue).toLowerCase().includes(value.toLowerCase());
          }
          return true;
        });
      }
    });

    return filtered;
  }, [data, searchTerm, filters, columns]);

  // Sort filtered data
  const sortedData = useMemo(() => {
    if (!sortConfig) return filteredData;

    const column = columns.find(col => col.key === sortConfig.key);
    if (!column) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = column.accessor(a);
      const bValue = column.accessor(b);

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [filteredData, sortConfig, columns]);

  const handleSort = (columnKey: string) => {
    const column = columns.find(col => col.key === columnKey);
    if (!column?.sortable) return;

    setSortConfig(current => {
      if (current?.key === columnKey) {
        return current.direction === 'asc' 
          ? { key: columnKey, direction: 'desc' }
          : null;
      }
      return { key: columnKey, direction: 'asc' };
    });
  };

  const handleFilterChange = (columnKey: string, value: string) => {
    setFilters(current => ({
      ...current,
      [columnKey]: value
    }));
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilters({});
    setSortConfig(null);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        {searchable && (
          <div className="flex-1">
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}
        
        {(searchTerm || Object.values(filters).some(f => f) || sortConfig) && (
          <button
            onClick={clearFilters}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Column Filters */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {columns.filter(col => col.filterable).map(column => (
          <div key={column.key} className="space-y-1">
            <label className="text-xs font-medium text-gray-600">{column.header}</label>
            <input
              type="text"
              placeholder={`Filter ${column.header.toLowerCase()}...`}
              value={filters[column.key] || ""}
              onChange={(e) => handleFilterChange(column.key, e.target.value)}
              className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        ))}
      </div>

      {/* Results Summary */}
      <div className="flex justify-between items-center text-sm text-gray-600">
        <span>
          Showing {sortedData.length} of {data.length} entries
          {searchTerm && ` for "${searchTerm}"`}
        </span>
        {sortConfig && (
          <span className="text-blue-600">
            Sorted by {columns.find(col => col.key === sortConfig.key)?.header} 
            ({sortConfig.direction === 'asc' ? 'ascending' : 'descending'})
          </span>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <Table>
          <THead>
            <TR className="bg-gray-50">
              {columns.map(column => (
                <TH 
                  key={column.key}
                  className={`${column.sortable ? 'cursor-pointer hover:bg-gray-100 select-none' : ''}`}
                  onClick={() => handleSort(column.key)}
                >
                  <div className="flex items-center space-x-2">
                    <span>{column.header}</span>
                    {column.sortable && (
                      <div className="flex flex-col">
                        <svg 
                          className={`w-3 h-3 ${
                            sortConfig?.key === column.key && sortConfig.direction === 'asc' 
                              ? 'text-blue-600' 
                              : 'text-gray-400'
                          }`} 
                          fill="currentColor" 
                          viewBox="0 0 20 20"
                        >
                          <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                        </svg>
                        <svg 
                          className={`w-3 h-3 -mt-1 ${
                            sortConfig?.key === column.key && sortConfig.direction === 'desc' 
                              ? 'text-blue-600' 
                              : 'text-gray-400'
                          }`} 
                          fill="currentColor" 
                          viewBox="0 0 20 20"
                        >
                          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </TH>
              ))}
            </TR>
          </THead>
          <TBody>
            {sortedData.map((item, index) => (
              <TR key={index} className="hover:bg-gray-50">
                {columns.map(column => (
                  <TD key={column.key}>
                    {column.render 
                      ? column.render(column.accessor(item), item)
                      : column.accessor(item)
                    }
                  </TD>
                ))}
              </TR>
            ))}
          </TBody>
        </Table>
        
        {sortedData.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            {searchTerm || Object.values(filters).some(f => f) 
              ? "No results found. Try adjusting your search or filters."
              : emptyMessage
            }
          </div>
        )}
      </div>
    </div>
  );
}
