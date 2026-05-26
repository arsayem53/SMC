"use client"

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { EnhancedTable } from "@/components/ui/EnhancedTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { BidFromDB } from "@/lib/api";

interface BidsTableClientProps {
  bids: BidFromDB[];
  onEditBid?: (bid: BidFromDB) => void;
  onDeleteBid?: (bidId: number) => void;
}

export function BidsTableClient({ bids, onEditBid, onDeleteBid }: BidsTableClientProps) {
  const columns = [
    {
      key: 'tender_id',
      header: 'Tender',
      accessor: (bid: BidFromDB) => bid.tender_id,
      sortable: true,
      render: (value: number, bid: BidFromDB) => (
        <div className="text-sm">
          <div className="font-mono font-medium">T-{value}</div>
          <div className="text-gray-600 truncate max-w-xs">{bid.tender_title || 'No title'}</div>
        </div>
      )
    },
    {
      key: 'service_type',
      header: 'Service',
      accessor: (bid: BidFromDB) => bid.service_type || 'N/A',
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <Badge variant="info">{value}</Badge>
      )
    },
    {
      key: 'bid_amount',
      header: 'Bid Amount',
      accessor: (bid: BidFromDB) => bid.bid_amount,
      sortable: true,
      render: (value: number) => (
        <span className="font-mono font-medium text-green-600">৳{value.toLocaleString()}</span>
      )
    },
    {
      key: 'delivery_time',
      header: 'Delivery Time',
      accessor: (bid: BidFromDB) => bid.delivery_time,
      sortable: true,
      render: (value: number) => (
        <span className="text-sm">{value} hours</span>
      )
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (bid: BidFromDB) => bid.status,
      sortable: true,
      filterable: true,
      render: (value: string) => (
        <Badge 
          variant={
            value === 'accepted' 
              ? 'success' 
              : value === 'rejected' 
              ? 'danger' 
              : value === 'expired'
              ? 'default'
              : 'warning'
          }
        >
          {value}
        </Badge>
      )
    },
    {
      key: 'created_at',
      header: 'Submitted',
      accessor: (bid: BidFromDB) => bid.created_at,
      sortable: true,
      render: (value: string) => (
        <div className="text-sm">
          <div>{new Date(value).toLocaleDateString()}</div>
          <div className="text-gray-500 text-xs">{new Date(value).toLocaleTimeString()}</div>
        </div>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      accessor: () => '',
      render: (_: any, bid: BidFromDB) => (
        <div className="flex space-x-2">
          {bid.status === 'pending' && onEditBid && (
            <Button 
              size="sm" 
              variant="secondary"
              onClick={() => onEditBid(bid)}
            >
              Edit
            </Button>
          )}
          {(bid.status === 'pending' || bid.status === 'rejected') && onDeleteBid && (
            <Button 
              size="sm" 
              variant="danger"
              onClick={() => onDeleteBid(bid.id)}
            >
              Delete
            </Button>
          )}
          <Button 
            size="sm" 
            variant="secondary"
            onClick={() => {
              // Navigate to tender details
              window.open(`/transporter/tenders/${bid.tender_id}`, '_blank');
            }}
          >
            View Tender
          </Button>
        </div>
      )
    }
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold">My Bids</h3>
            <p className="text-sm text-gray-600">
              {bids.length} total bids • {bids.filter(b => b.status === 'pending').length} pending
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <EnhancedTable
          data={bids}
          columns={columns}
          searchable={true}
          searchPlaceholder="Search by tender title..."
          emptyMessage="No bids found. Start bidding on available tenders."
        />
      </CardContent>
    </Card>
  );
}