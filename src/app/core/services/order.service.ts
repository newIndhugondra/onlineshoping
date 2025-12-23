import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { map, tap, catchError } from 'rxjs/operators';
import { 
  Order, 
  OrderStatus, 
  CreateOrderRequest, 
  UpdateOrderRequest, 
  OrderSearchParams,
  OrderSearchResult,
  CancelOrderRequest,
  RefundRequest,
  ReturnRequest 
} from '../models/order.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly API_URL = environment.apiUrl;

  private ordersSubject = new BehaviorSubject<Order[]>([]);
  private currentOrderSubject = new BehaviorSubject<Order | null>(null);

  public orders$ = this.ordersSubject.asObservable();
  public currentOrder$ = this.currentOrderSubject.asObservable();

  constructor(private http: HttpClient) {}

  // Order Creation
  createOrder(request: CreateOrderRequest): Observable<Order> {
    return this.http.post<Order>(`${this.API_URL}/orders`, request)
      .pipe(
        tap(order => {
          this.currentOrderSubject.next(order);
        }),
        catchError(this.handleError)
      );
  }

  // Order Retrieval
  getOrder(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.API_URL}/orders/${id}`)
      .pipe(
        tap(order => this.currentOrderSubject.next(order)),
        catchError(this.handleError)
      );
  }

  getOrderByNumber(orderNumber: string): Observable<Order> {
    return this.http.get<Order>(`${this.API_URL}/orders/by-number/${orderNumber}`)
      .pipe(
        tap(order => this.currentOrderSubject.next(order)),
        catchError(this.handleError)
      );
  }

  getUserOrders(userId?: string, params?: OrderSearchParams): Observable<OrderSearchResult> {
    let httpParams = new HttpParams();
    
    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page.toString());
      if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.dateFrom) httpParams = httpParams.set('dateFrom', params.dateFrom.toISOString());
      if (params.dateTo) httpParams = httpParams.set('dateTo', params.dateTo.toISOString());
      if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
      if (params.sortOrder) httpParams = httpParams.set('sortOrder', params.sortOrder);
    }

    const endpoint = userId ? `${this.API_URL}/orders/user/${userId}` : `${this.API_URL}/orders`;
    
    return this.http.get<OrderSearchResult>(endpoint, { params: httpParams })
      .pipe(
        tap(result => this.ordersSubject.next(result.orders)),
        catchError(this.handleError)
      );
  }

  // Order Management
  updateOrder(id: string, request: UpdateOrderRequest): Observable<Order> {
    return this.http.put<Order>(`${this.API_URL}/orders/${id}`, request)
      .pipe(
        tap(order => this.currentOrderSubject.next(order)),
        catchError(this.handleError)
      );
  }

  updateOrderStatus(id: string, status: OrderStatus, notes?: string): Observable<Order> {
    return this.http.patch<Order>(`${this.API_URL}/orders/${id}/status`, { status, notes })
      .pipe(
        tap(order => this.currentOrderSubject.next(order)),
        catchError(this.handleError)
      );
  }

  // Order Cancellation
  cancelOrder(id: string, request: CancelOrderRequest): Observable<Order> {
    return this.http.post<Order>(`${this.API_URL}/orders/${id}/cancel`, request)
      .pipe(
        tap(order => this.currentOrderSubject.next(order)),
        catchError(this.handleError)
      );
  }

  // Order Refunds
  requestRefund(id: string, request: RefundRequest): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.API_URL}/orders/${id}/refund`, request)
      .pipe(catchError(this.handleError));
  }

  processRefund(id: string, refundId: string, status: 'approved' | 'rejected'): Observable<Order> {
    return this.http.patch<Order>(`${this.API_URL}/orders/${id}/refund/${refundId}`, { status })
      .pipe(
        tap(order => this.currentOrderSubject.next(order)),
        catchError(this.handleError)
      );
  }

  // Order Returns
  requestReturn(id: string, request: ReturnRequest): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.API_URL}/orders/${id}/return`, request)
      .pipe(catchError(this.handleError));
  }

  processReturn(id: string, returnId: string, status: 'approved' | 'rejected'): Observable<Order> {
    return this.http.patch<Order>(`${this.API_URL}/orders/${id}/return/${returnId}`, { status })
      .pipe(
        tap(order => this.currentOrderSubject.next(order)),
        catchError(this.handleError)
      );
  }

  // Order Tracking
  getOrderTracking(id: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/orders/${id}/tracking`)
      .pipe(catchError(this.handleError));
  }

  getOrderTimeline(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/orders/${id}/timeline`)
      .pipe(catchError(this.handleError));
  }

  // Shipping and Delivery
  estimateDelivery(id: string): Observable<{ estimatedDate: Date; shippingMethod: string }> {
    return this.http.get<{ estimatedDate: Date; shippingMethod: string }>(
      `${this.API_URL}/orders/${id}/delivery-estimate`
    ).pipe(catchError(this.handleError));
  }

  updateShippingAddress(id: string, address: any): Observable<Order> {
    return this.http.put<Order>(`${this.API_URL}/orders/${id}/shipping-address`, address)
      .pipe(
        tap(order => this.currentOrderSubject.next(order)),
        catchError(this.handleError)
      );
  }

  // Order Communication
  addOrderNote(id: string, note: string): Observable<Order> {
    return this.http.post<Order>(`${this.API_URL}/orders/${id}/notes`, { note })
      .pipe(
        tap(order => this.currentOrderSubject.next(order)),
        catchError(this.handleError)
      );
  }

  contactSupport(id: string, message: string): Observable<{ success: boolean; ticketId: string }> {
    return this.http.post<{ success: boolean; ticketId: string }>(
      `${this.API_URL}/orders/${id}/support`, { message }
    ).pipe(catchError(this.handleError));
  }

  // Reorder Functionality
  reorder(id: string): Observable<{ success: boolean; message: string; newOrderId?: string }> {
    return this.http.post<{ success: boolean; message: string; newOrderId?: string }>(
      `${this.API_URL}/orders/${id}/reorder`, {}
    ).pipe(catchError(this.handleError));
  }

  reorderItems(id: string, itemIds: string[]): Observable<{ success: boolean; message: string; newOrderId?: string }> {
    return this.http.post<{ success: boolean; message: string; newOrderId?: string }>(
      `${this.API_URL}/orders/${id}/reorder-items`, { itemIds }
    ).pipe(catchError(this.handleError));
  }

  // Download Invoices
  downloadInvoice(id: string, format: 'pdf' | 'html' = 'pdf'): Observable<Blob> {
    return this.http.get(`${this.API_URL}/orders/${id}/invoice?format=${format}`, { 
      responseType: 'blob' 
    }).pipe(catchError(this.handleError));
  }

  // Order Statistics (Admin)
  getOrderStatistics(dateFrom?: Date, dateTo?: Date): Observable<any> {
    let params = new HttpParams();
    if (dateFrom) params = params.set('dateFrom', dateFrom.toISOString());
    if (dateTo) params = params.set('dateTo', dateTo.toISOString());

    return this.http.get<any>(`${this.API_URL}/orders/statistics`, { params })
      .pipe(catchError(this.handleError));
  }

  // Utility Methods
  getCurrentOrder(): Order | null {
    return this.currentOrderSubject.value;
  }

  getCurrentOrders(): Order[] {
    return this.ordersSubject.value;
  }

  getOrderStatusColor(status: OrderStatus): string {
    const statusColors = {
      'pending': 'warning',
      'confirmed': 'info',
      'processing': 'primary',
      'shipped': 'secondary',
      'delivered': 'success',
      'cancelled': 'danger',
      'refunded': 'dark',
      'returned': 'dark'
    };
    return statusColors[status] || 'secondary';
  }

  getOrderStatusIcon(status: OrderStatus): string {
    const statusIcons = {
      'pending': 'clock',
      'confirmed': 'check-circle',
      'processing': 'cog',
      'shipped': 'truck',
      'delivered': 'check-double',
      'cancelled': 'times-circle',
      'refunded': 'undo',
      'returned': 'reply'
    };
    return statusIcons[status] || 'circle';
  }

  canCancelOrder(order: Order): boolean {
    const cancelableStatuses: OrderStatus[] = ['pending', 'confirmed'];
    return cancelableStatuses.includes(order.status) && 
           !order.cancelledAt && 
           !order.shippedAt;
  }

  canReturnOrder(order: Order): boolean {
    return order.status === 'delivered' && 
           !order.cancelledAt && 
           !order.deliveredAt;
  }

  canTrackOrder(order: Order): boolean {
    const trackableStatuses: OrderStatus[] = ['confirmed', 'processing', 'shipped'];
    return trackableStatuses.includes(order.status);
  }

  // Mock Data for Development
  getMockOrders(): Order[] {
    return [
      {
        id: '1',
        orderNumber: 'ORD-001',
        userId: 'user-123',
        status: 'delivered',
        items: [],
        shippingAddress: {
          firstName: 'John',
          lastName: 'Doe',
          addressLine1: '123 Main St',
          city: 'New York',
          state: 'NY',
          postalCode: '10001',
          country: 'US'
        },
        billingAddress: {
          firstName: 'John',
          lastName: 'Doe',
          addressLine1: '123 Main St',
          city: 'New York',
          state: 'NY',
          postalCode: '10001',
          country: 'US'
        },
        payment: {
          method: 'credit_card',
          status: 'captured',
          gateway: 'stripe'
        },
        totals: {
          subtotal: 299.99,
          taxAmount: 24.00,
          shippingAmount: 0,
          discountAmount: 0,
          totalAmount: 323.99,
          currency: 'USD',
          paidAmount: 323.99,
          refundedAmount: 0,
          dueAmount: 0,
          appliedDiscounts: []
        },
        tracking: [],
        timeline: [],
        metadata: {},
        createdAt: new Date(),
        updatedAt: new Date(),
        deliveredAt: new Date()
      }
      // Add more mock orders as needed
    ];
  }

  private handleError(error: any): Observable<never> {
    let errorMessage = 'An error occurred while processing your order';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    console.error('Order Service Error:', error);
    return throwError(errorMessage);
  }
}

