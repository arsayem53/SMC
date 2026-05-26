import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// Define types based on actual database schema and API responses
export interface Demand {
  id: number;
  crop_type: string;
  quantity_required: number;
  deadline: string;
  price_per_unit?: number | null;
  region?: string | null;
  status: 'open' | 'closed' | 'fulfilled';
  created_by?: number;
  created_by_name?: string;
  created_at?: string;
}

export interface InventoryItem {
  id: number;
  crop_type: string;
  quantity: number;
  unit: string;
  source_farmer_id?: number | null;
  farmer_name?: string | null;
  procurement_date?: string;
  expiry_date?: string;
  storage_location?: string;
  status: 'in_storage' | 'allocated' | 'sold';
}

export interface InventoryResponse {
  items: InventoryItem[];
  summary: Array<{
    crop_type: string;
    total_quantity: number;
    lot_count: number
  }>;
}

export interface ComplaintFromDB {
  id: number;
  customer_id: number;
  reseller_id: number;
  customer_name: string;
  reseller_name: string;
  reported_price: number;
  max_allowed_price: number;
  description?: string | null;
  status: string;
  created_at: string;
  user_id: number;
  type: string;
  priority: string;
}

export interface AllocationFromDB {
  id: number;
  reseller_id: number;
  inventory_id: number;
  allocated_quantity: number;
  government_price: number;
  max_selling_price: number;
  allocation_date: string;
  status: 'active' | 'sold_out' | 'expired';
  reseller_name?: string;
  crop_type?: string;
  total_inventory_quantity?: number;
}

export interface PurchaseFromDB {
  id: number;
  customer_id: number;
  reseller_id: number;
  allocation_id: number;
  quantity: number;
  unit_price: number;
  total_amount: number;
  created_at: string;
  customer_name?: string;
  reseller_name?: string;
  inventory_id?: number;
  crop_type?: string;
}

export interface TenderFromDB {
  id: number;
  title: string;
  description?: string;
  service_type: string;
  budget_range?: number;
  deadline: string;
  location?: string;
  status: string;
  created_at: string;
  bid_count?: number;
}

export interface BidFromDB {
  id: number;
  tender_id: number;
  bidder_id: number;
  bid_amount: number;
  delivery_time: number;
  notes?: string;
  status: string;
  created_at: string;
  tender_title?: string;
  service_type?: string;
  bidder_name?: string;
}

export interface PriceFromDB {
  id: number;
  reseller_id: number;
  inventory_id: number;
  max_selling_price: number;
  allocated_quantity: number;
  allocation_status: string;
  crop_type: string;
  unit: string;
  reseller_name?: string;
  updated_at: string;
}

// Legacy interfaces (keeping for backward compatibility)
export interface Allocation {
  id: number;
  reseller_id: number;
  inventory_id: number;
  allocated_quantity: number;
  government_price: number;
  max_selling_price: number;
  allocation_date: string;
  status: 'active' | 'sold_out' | 'expired';
}

export interface Purchase {
  id: number;
  customer_id: number;
  inventory_id: number;
  quantity: number;
  price_per_unit: number;
  total_price: number;
  payment_status: string;
  created_at: string;
}

export interface CreatePurchaseRequest {
  reseller_id: number;
  allocation_id: number;
  quantity: number;
  unit_price: number;
  total_amount?: number;
  customer_name?: string;
  customer_phone?: string;
  payment_method?: string;
}

export interface SubmissionFromDB {
  id: number;
  farmer_id: number;
  demand_id: number;
  expected_yield: number;
  harvest_date: string;
  location?: string | null;
  status: string;
  created_at: string;
  crop_type?: string; // from JOIN
  region?: string; // from JOIN
  farmer_name?: string; // from JOIN
}

export interface Submission {
  id: number;
  farmer_id: number;
  demand_id: number;
  quantity_submitted: number;
  price_per_unit: number;
  delivery_location: string;
  status: string;
  submitted_at: string;
}

export interface Tender {
  id: number;
  submission_id: number;
  transport_company_id: number;
  pickup_location: string;
  delivery_location: string;
  deadline: string;
  weight: number;
  distance: number;
  status: string;
  created_at: string;
}

export interface Bid {
  id: number;
  tender_id: number;
  transporter_id: number;
  bid_amount: number;
  delivery_time: number;
  status: string;
  created_at: string;
}

export interface Price {
  id: number;
  reseller_id: number;
  inventory_id: number;
  price_per_unit: number;
  updated_at: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  created_at: string;
}

export interface SaleWithDetails {
  id: number;
  customer_id: number;
  reseller_id: number;
  allocation_id: number;
  quantity: number;
  unit_price: number;
  total_amount: number;
  created_at: string;
  customer_name?: string;
  crop_type?: string;
  payment_status: string;
  delivery_status: string;
}

export interface SalesStats {
  total_sales: number;
  total_revenue: number;
  pending_deliveries: number;
  average_sale_value: number;
}

export interface PricingStats {
  avg_margin: number;
  compliant_prices: number;
  total_crops: number;
  violations: number;
}

export interface PriceEntryWithCompliance {
  id: number;
  crop_type: string;
  current_price: number;
  max_allowed_price: number;
  market_price: number;
  margin_percentage: number;
  last_updated: string;
  status: string;
  compliance_status: 'compliant' | 'warning' | 'violation';
}

export interface BidStats {
  total_bids: number;
  pending_bids: number;
  won_bids: number;
  success_rate: number;
}

export interface BidWithDetails {
  id: number;
  tender_id: number;
  bidder_id: number;
  bid_amount: number;
  delivery_time: number;
  notes?: string;
  status: string;
  created_at: string;
  tender_title?: string;
  service_type?: string;
  deadline?: string;
  location?: string;
}

// Fleet Management interfaces
export interface FleetVehicle {
  id: number;
  transporter_id: number;
  vehicle_number: string;
  vehicle_type: string;
  capacity: number;
  status: string;
  current_location?: string;
  driver_id?: number;
  driver_name?: string;
  last_maintenance?: string;
  next_maintenance?: string;
  fuel_efficiency?: number;
  insurance_expiry?: string;
  permit_expiry?: string;
  total_distance?: number;
  created_at: string;
}

export interface FleetDriver {
  id: number;
  transporter_id: number;
  name: string;
  license_number: string;
  phone: string;
  experience_years: number;
  status: string;
  current_location?: string;
  assigned_vehicle_id?: number;
  assigned_vehicle_number?: string;
  rating?: number;
  total_trips?: number;
  license_expiry?: string;
  created_at: string;
}

export interface FleetData {
  vehicles: FleetVehicle[];
  drivers: FleetDriver[];
  stats: {
    total_vehicles: number;
    active_vehicles: number;
    total_drivers: number;
    available_drivers: number;
    maintenance_due: number;
  };
}

export interface TransportJob {
  id: number;
  tender_id?: number;
  transporter_id: number;
  pickup_location: string;
  delivery_location: string;
  crop_type?: string;
  quantity: number;
  pickup_date: string;
  delivery_date?: string;
  actual_pickup_date?: string;
  actual_delivery_date?: string;
  status: string;
  vehicle_id?: number;
  driver_id?: number;
  vehicle_number?: string;
  driver_name?: string;
  distance?: number;
  total_payment?: number;
  payment_status?: string;
  pickup_contact?: string;
  delivery_contact?: string;
  special_instructions?: string;
  tender_title?: string;
  service_type?: string;
  created_at: string;
}

export interface JobData {
  jobs: TransportJob[];
  stats: {
    active_jobs: number;
    completed_this_month: number;
    on_time_delivery: number;
    total_revenue: number;
  };
}

// Legacy Inventory interface (renamed to avoid conflicts)
export interface Inventory {
  id: number;
  crop_type: string;
  quantity: number;
  unit: string;
  source_location: string;
  quality_grade: string;
  expiry_date?: string;
  created_at: string;
}

export interface AnalyticsData {
  procurement: Array<{
    crop_type: string;
    total_demand: number;
    demand_count: number;
    avg_price: number | null;
  }>;
  regional: Array<{
    region: string;
    crop_type: string;
    total_demand: number;
    total_supply: number;
    supply_gap: number;
  }>;
  resellerPerf: Array<{
    id: number;
    username: string;
    total_allocations: number;
    total_quantity_received: number;
    avg_selling_price: number | null;
    complaint_count: number;
  }>;
}

// Create the API slice
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
  }),
  tagTypes: [
    'Demand',
    'Allocation',
    'Complaint',
    'Purchase',
    'Submission',
    'Tender',
    'Bid',
    'Price',
    'User',
    'Inventory',
    'Analytics',
    'Fleet',
    'Job'
  ],
  endpoints: (builder) => ({
    // Demands endpoints
    getDemands: builder.query<Demand[], { status?: string; region?: string; crop?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.status) searchParams.set('status', params.status);
        if (params.region) searchParams.set('region', params.region);
        if (params.crop) searchParams.set('crop', params.crop);
        return `demands?${searchParams.toString()}`;
      },
      providesTags: ['Demand'],
    }),
    createDemand: builder.mutation<{ message: string }, Partial<Demand>>({
      query: (demand) => ({
        url: 'demands',
        method: 'POST',
        body: demand,
      }),
      invalidatesTags: ['Demand'],
    }),
    updateDemand: builder.mutation<{ message: string }, { id: number; data: Partial<Demand> }>({
      query: ({ id, data }) => ({
        url: `demands/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Demand'],
    }),
    deleteDemand: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `demands/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Demand'],
    }),

    // Allocations endpoints - now with proper GET endpoint
    getAllocations: builder.query<AllocationFromDB[], void>({
      query: () => 'allocations',
      providesTags: ['Allocation'],
    }),
    createAllocation: builder.mutation<{ message: string }, { inventory_id: number; reseller_id: number; quantity: number; max_selling_price: number }>({
      query: (allocation) => ({
        url: 'allocations',
        method: 'POST',
        body: allocation,
      }),
      invalidatesTags: ['Allocation', 'Inventory'],
    }),
    updateAllocation: builder.mutation<{ message: string }, { id: number; data: Partial<AllocationFromDB> }>({
      query: ({ id, data }) => ({
        url: `allocations/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Allocation', 'Inventory'],
    }),
    deleteAllocation: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `allocations/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Allocation', 'Inventory'],
    }),
    getResellerAllocations: builder.query<AllocationFromDB[], string>({
      query: (resellerId) => `allocations/reseller/${resellerId}`,
      providesTags: ['Allocation'],
    }),

    // Complaints endpoints - returns ComplaintFromDB[] (with customer_name, reseller_name)
    getComplaints: builder.query<ComplaintFromDB[], { status?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.status) searchParams.set('status', params.status);
        return `complaints?${searchParams.toString()}`;
      },
      providesTags: ['Complaint'],
    }),
    createComplaint: builder.mutation<{ message: string }, Partial<ComplaintFromDB>>({
      query: (complaint) => ({
        url: 'complaints',
        method: 'POST',
        body: complaint,
      }),
      invalidatesTags: ['Complaint'],
    }),
    updateComplaintStatus: builder.mutation<{ message: string }, { id: number; status: string }>({
      query: ({ id, status }) => ({
        url: `complaints/${id}`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Complaint'],
    }),
    deleteComplaint: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `complaints/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Complaint'],
    }),

    // Purchases endpoints - now with proper GET endpoint
    getPurchases: builder.query<PurchaseFromDB[], { customer_id?: string; reseller_id?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.customer_id) searchParams.set('customer_id', params.customer_id);
        if (params.reseller_id) searchParams.set('reseller_id', params.reseller_id);
        return `purchases?${searchParams.toString()}`;
      },
      providesTags: ['Purchase'],
    }),
    createPurchase: builder.mutation<{ message: string }, CreatePurchaseRequest>({
      query: (purchase) => ({
        url: 'purchases',
        method: 'POST',
        body: purchase,
      }),
      invalidatesTags: ['Purchase', 'Inventory'],
    }),
    updatePurchase: builder.mutation<{ message: string }, { id: number; quantity?: number; unit_price?: number }>({
      query: ({ id, ...data }) => ({
        url: `purchases/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Purchase'],
    }),
    deletePurchase: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `purchases/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Purchase'],
    }),

    // Sales endpoints
    getSales: builder.query<SaleWithDetails[], { reseller_id?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.reseller_id) searchParams.set('reseller_id', params.reseller_id);
        return `sales?${searchParams.toString()}`;
      },
      providesTags: ['Purchase'],
    }),
    getSalesStats: builder.query<SalesStats, { reseller_id?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.reseller_id) searchParams.set('reseller_id', params.reseller_id);
        searchParams.set('stats_only', 'true');
        return `sales?${searchParams.toString()}`;
      },
      providesTags: ['Purchase'],
    }),
    updateSaleStatus: builder.mutation<{ message: string }, { id: number; payment_status?: string; delivery_status?: string }>({
      query: ({ id, ...data }) => ({
        url: `sales/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Purchase'],
    }),

    // Submissions endpoints - now with proper GET endpoint
    getSubmissions: builder.query<SubmissionFromDB[], { status?: string; farmer_id?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.status) searchParams.set('status', params.status);
        if (params.farmer_id) searchParams.set('farmer_id', params.farmer_id);
        return `submissions?${searchParams.toString()}`;
      },
      providesTags: ['Submission'],
    }),
    getFarmerSubmissions: builder.query<SubmissionFromDB[], string>({
      query: (farmerId) => `submissions/farmer/${farmerId}`,
      providesTags: ['Submission'],
    }),
    createSubmission: builder.mutation<{ message: string }, { demand_id: number; expected_yield: number; harvest_date: string; location?: string | null }>({
      query: (submission) => ({
        url: 'submissions',
        method: 'POST',
        body: submission,
      }),
      invalidatesTags: ['Submission'],
    }),
    updateSubmissionStatus: builder.mutation<{ message: string }, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `submissions/${id}`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: ['Submission'],
    }),
    updateSubmission: builder.mutation<{ message: string }, { id: number; expected_yield: number; harvest_date: string; location?: string | null }>({
      query: ({ id, ...submission }) => ({
        url: `submissions/${id}`,
        method: 'PUT',
        body: submission,
      }),
      invalidatesTags: ['Submission'],
    }),
    deleteSubmission: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `submissions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Submission'],
    }),

    // Tenders endpoints - now with proper GET endpoint
    getTenders: builder.query<TenderFromDB[], { status?: string; service_type?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.status) searchParams.set('status', params.status);
        if (params.service_type) searchParams.set('service_type', params.service_type);
        return `tenders?${searchParams.toString()}`;
      },
      providesTags: ['Tender'],
    }),
    getActiveTenders: builder.query<TenderFromDB[], void>({
      query: () => 'tenders/active',
      providesTags: ['Tender'],
    }),
    createTender: builder.mutation<{ message: string }, Partial<Tender>>({
      query: (tender) => ({
        url: 'tenders',
        method: 'POST',
        body: tender,
      }),
      invalidatesTags: ['Tender'],
    }),
    updateTenderStatus: builder.mutation<{ message: string }, { id: string; status: string }>({
      query: ({ id, status }) => ({
        url: `tenders/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Tender'],
    }),

    // Bids endpoints - now with proper GET endpoint
    getBids: builder.query<BidFromDB[], { tender_id?: string; status?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.tender_id) searchParams.set('tender_id', params.tender_id);
        if (params.status) searchParams.set('status', params.status);
        return `bids?${searchParams.toString()}`;
      },
      providesTags: ['Bid'],
    }),
    createBid: builder.mutation<{ message: string }, { tender_id: number; bid_amount: number; delivery_time: number; notes?: string }>({
      query: (bid) => ({
        url: 'bids',
        method: 'POST',
        body: bid,
      }),
      invalidatesTags: ['Bid', 'Tender'],
    }),

    // Bid stats endpoints for transporters
    getBidStats: builder.query<BidStats, { transporter_id?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.transporter_id) searchParams.set('transporter_id', params.transporter_id);
        searchParams.set('stats_only', 'true');
        return `bids-stats?${searchParams.toString()}`;
      },
      providesTags: ['Bid'],
    }),
    getBidHistory: builder.query<BidWithDetails[], { transporter_id?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.transporter_id) searchParams.set('transporter_id', params.transporter_id);
        return `bids-stats?${searchParams.toString()}`;
      },
      providesTags: ['Bid'],
    }),

    // Fleet management endpoints
    getFleet: builder.query<FleetData, { transporter_id?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.transporter_id) searchParams.set('transporter_id', params.transporter_id);
        return `fleet?${searchParams.toString()}`;
      },
      providesTags: ['Fleet'],
    }),
    createVehicle: builder.mutation<{ message: string; id: number }, {
      vehicle_number: string;
      vehicle_type: string;
      capacity: number;
      current_location?: string;
      fuel_efficiency?: number;
      insurance_expiry?: string;
      permit_expiry?: string;
    }>({
      query: (vehicle) => ({
        url: 'fleet',
        method: 'POST',
        body: { type: 'vehicle', ...vehicle },
      }),
      invalidatesTags: ['Fleet'],
    }),
    createDriver: builder.mutation<{ message: string; id: number }, {
      name: string;
      license_number: string;
      phone: string;
      experience_years?: number;
      license_expiry?: string;
    }>({
      query: (driver) => ({
        url: 'fleet',
        method: 'POST',
        body: { type: 'driver', ...driver },
      }),
      invalidatesTags: ['Fleet'],
    }),
    updateVehicle: builder.mutation<{ message: string }, {
      id: number;
      vehicle_number?: string;
      vehicle_type?: string;
      capacity?: number;
      status?: string;
      current_location?: string;
      driver_id?: number;
      fuel_efficiency?: number;
      insurance_expiry?: string;
      permit_expiry?: string;
    }>({
      query: ({ id, ...vehicle }) => ({
        url: `fleet/${id}`,
        method: 'PUT',
        body: { type: 'vehicle', ...vehicle },
      }),
      invalidatesTags: ['Fleet'],
    }),
    updateDriver: builder.mutation<{ message: string }, {
      id: number;
      name?: string;
      phone?: string;
      status?: string;
      current_location?: string;
      assigned_vehicle_id?: number;
      license_expiry?: string;
    }>({
      query: ({ id, ...driver }) => ({
        url: `fleet/${id}`,
        method: 'PUT',
        body: { type: 'driver', ...driver },
      }),
      invalidatesTags: ['Fleet'],
    }),
    deleteVehicle: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `fleet/${id}`,
        method: 'DELETE',
        body: { type: 'vehicle' },
      }),
      invalidatesTags: ['Fleet'],
    }),
    deleteDriver: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `fleet/${id}`,
        method: 'DELETE',
        body: { type: 'driver' },
      }),
      invalidatesTags: ['Fleet'],
    }),

    // Jobs management endpoints
    getJobs: builder.query<JobData, { transporter_id?: string; status?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.transporter_id) searchParams.set('transporter_id', params.transporter_id);
        if (params.status) searchParams.set('status', params.status);
        return `jobs?${searchParams.toString()}`;
      },
      providesTags: ['Job'],
    }),
    createJob: builder.mutation<{ message: string; id: number }, {
      tender_id?: number;
      pickup_location: string;
      delivery_location: string;
      crop_type?: string;
      quantity: number;
      pickup_date: string;
      delivery_date?: string;
      vehicle_id?: number;
      driver_id?: number;
      total_payment?: number;
      pickup_contact?: string;
      delivery_contact?: string;
      special_instructions?: string;
    }>({
      query: (job) => ({
        url: 'jobs',
        method: 'POST',
        body: job,
      }),
      invalidatesTags: ['Job'],
    }),
    updateJob: builder.mutation<{ message: string }, {
      id: number;
      status?: string;
      vehicle_id?: number;
      driver_id?: number;
      actual_pickup_date?: string;
      actual_delivery_date?: string;
      payment_status?: string;
      special_instructions?: string;
    }>({
      query: ({ id, ...job }) => ({
        url: `jobs/${id}`,
        method: 'PUT',
        body: job,
      }),
      invalidatesTags: ['Job'],
    }),
    deleteJob: builder.mutation<{ message: string }, number>({
      query: (id) => ({
        url: `jobs/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Job'],
    }),

    // Prices endpoints - now with proper GET endpoint
    getPrices: builder.query<PriceFromDB[], { reseller_id?: string; crop_type?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.reseller_id) searchParams.set('reseller_id', params.reseller_id);
        if (params.crop_type) searchParams.set('crop_type', params.crop_type);
        return `prices?${searchParams.toString()}`;
      },
      providesTags: ['Price'],
    }),
    getPublicPrices: builder.query<PriceFromDB[], void>({
      query: () => 'prices/public',
      providesTags: ['Price'],
    }),
    updatePrice: builder.mutation<{ message: string }, { allocation_id: number; max_selling_price: number }>({
      query: (price) => ({
        url: 'prices',
        method: 'POST',
        body: price,
      }),
      invalidatesTags: ['Price'],
    }),

    // Pricing endpoints for resellers
    getPricingStats: builder.query<PricingStats, { reseller_id?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.reseller_id) searchParams.set('reseller_id', params.reseller_id);
        searchParams.set('stats_only', 'true');
        return `pricing?${searchParams.toString()}`;
      },
      providesTags: ['Price'],
    }),
    getPricingData: builder.query<PriceEntryWithCompliance[], { reseller_id?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.reseller_id) searchParams.set('reseller_id', params.reseller_id);
        return `pricing?${searchParams.toString()}`;
      },
      providesTags: ['Price'],
    }),

    // Inventory endpoints - returns { items: InventoryItem[], summary: [] }
    getInventory: builder.query<InventoryResponse, void>({
      query: () => 'inventory',
      providesTags: ['Inventory'],
    }),

    // Users endpoints
    getUserProfile: builder.query<User, void>({
      query: () => 'users/profile',
      providesTags: ['User'],
    }),
    getUsers: builder.query<User[], { role?: string; status?: string }>({
      query: (params = {}) => {
        const searchParams = new URLSearchParams();
        if (params.role) searchParams.set('role', params.role);
        if (params.status) searchParams.set('status', params.status);
        return `users?${searchParams.toString()}`;
      },
      providesTags: ['User'],
    }),

    // Analytics endpoints
    getAnalytics: builder.query<AnalyticsData, void>({
      query: () => 'analytics/dashboard',
      providesTags: ['Analytics'],
    }),

    // Auth endpoints
    login: builder.mutation<{ token: string; user: User }, { identifier: string; password: string }>({
      query: (credentials) => ({
        url: 'auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    register: builder.mutation<{ message: string }, { username: string; email: string; password: string; role: string }>({
      query: (userData) => ({
        url: 'auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
    verifyOTP: builder.mutation<{ message: string }, { email: string; otp: string }>({
      query: (otpData) => ({
        url: 'auth/verify-otp',
        method: 'POST',
        body: otpData,
      }),
    }),
  }),
});

// Export hooks
export const {
  // Demands
  useGetDemandsQuery,
  useCreateDemandMutation,
  useUpdateDemandMutation,
  useDeleteDemandMutation,

  // Allocations
  useGetAllocationsQuery,
  useCreateAllocationMutation,
  useUpdateAllocationMutation,
  useDeleteAllocationMutation,
  useGetResellerAllocationsQuery,

  // Complaints
  useGetComplaintsQuery,
  useCreateComplaintMutation,
  useUpdateComplaintStatusMutation,
  useDeleteComplaintMutation,

  // Purchases
  useGetPurchasesQuery,
  useCreatePurchaseMutation,
  useUpdatePurchaseMutation,
  useDeletePurchaseMutation,

  // Sales
  useGetSalesQuery,
  useGetSalesStatsQuery,
  useUpdateSaleStatusMutation,

  // Submissions
  useGetSubmissionsQuery,
  useGetFarmerSubmissionsQuery,
  useCreateSubmissionMutation,
  useUpdateSubmissionStatusMutation,
  useUpdateSubmissionMutation,
  useDeleteSubmissionMutation,

  // Tenders
  useGetTendersQuery,
  useGetActiveTendersQuery,
  useCreateTenderMutation,
  useUpdateTenderStatusMutation,

  // Bids
  useGetBidsQuery,
  useCreateBidMutation,

  // Bid Stats
  useGetBidStatsQuery,
  useGetBidHistoryQuery,

  // Prices
  useGetPricesQuery,
  useGetPublicPricesQuery,
  useUpdatePriceMutation,

  // Pricing
  useGetPricingStatsQuery,
  useGetPricingDataQuery,

  // Inventory
  useGetInventoryQuery,

  // Fleet
  useGetFleetQuery,
  useCreateVehicleMutation,
  useCreateDriverMutation,
  useUpdateVehicleMutation,
  useUpdateDriverMutation,
  useDeleteVehicleMutation,
  useDeleteDriverMutation,

  // Jobs
  useGetJobsQuery,
  useCreateJobMutation,
  useUpdateJobMutation,
  useDeleteJobMutation,

  // Users
  useGetUserProfileQuery,
  useGetUsersQuery,

  // Analytics
  useGetAnalyticsQuery,

  // Auth
  useLoginMutation,
  useRegisterMutation,
  useVerifyOTPMutation,
} = api;
