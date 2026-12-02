/**
 * Native STOMP over WebSocket Client for Real-Time Event Dispatch
 * Pure JavaScript with zero external npm dependencies.
 */

class StompWebSocketClient {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.subIdCounter = 0;
    this.subscriptions = new Map(); // subId -> { destination, callback }
    this.pendingSubscriptions = []; // array of { destination, callback, subId }
    this.reconnectTimer = null;
    this.listeners = new Set();
  }

  connect() {
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    // Use window.location.host so Vite proxies /ws to :8080 or connects directly
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        // Send STOMP CONNECT frame
        const connectFrame = 'CONNECT\naccept-version:1.1,1.2\nheart-beat:10000,10000\n\n\0';
        this.socket.send(connectFrame);
      };

      this.socket.onmessage = (event) => {
        this.handleMessage(event.data);
      };

      this.socket.onclose = () => {
        this.connected = false;
        this.notifyState(false);
        this.scheduleReconnect();
      };

      this.socket.onerror = (err) => {
        console.warn('[WebSocket] STOMP socket error, will reconnect...', err);
        this.socket.close();
      };
    } catch (err) {
      console.warn('[WebSocket] Connection failed, retrying in 3s...', err);
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimer) return;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 3000);
  }

  handleMessage(rawData) {
    if (typeof rawData !== 'string') return;

    // STOMP frames can be null-terminated or contain heartbeats (\n)
    const frames = rawData.split('\0');
    for (const frameText of frames) {
      const trimmed = frameText.trim();
      if (!trimmed) continue;

      const lines = trimmed.split('\n');
      const command = lines[0].trim();

      if (command === 'CONNECTED') {
        this.connected = true;
        this.notifyState(true);

        // Resubscribe all active subscriptions
        for (const [subId, sub] of this.subscriptions.entries()) {
          this.sendSubscribeFrame(subId, sub.destination);
        }
        // Flush pending subscriptions
        while (this.pendingSubscriptions.length > 0) {
          const { destination, callback, subId } = this.pendingSubscriptions.shift();
          this.subscriptions.set(subId, { destination, callback });
          this.sendSubscribeFrame(subId, destination);
        }
      } else if (command === 'MESSAGE') {
        let destination = '';
        let bodyStartIndex = -1;

        for (let i = 1; i < lines.length; i++) {
          const line = lines[i];
          if (line.startsWith('destination:')) {
            destination = line.substring('destination:'.length).trim();
          } else if (line === '' || line === '\r') {
            bodyStartIndex = i + 1;
            break;
          }
        }

        if (bodyStartIndex !== -1) {
          const bodyText = lines.slice(bodyStartIndex).join('\n');
          try {
            const data = JSON.parse(bodyText);
            this.dispatchMessage(destination, data);
          } catch (e) {
            this.dispatchMessage(destination, bodyText);
          }
        }
      }
    }
  }

  sendSubscribeFrame(subId, destination) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN && this.connected) {
      const frame = `SUBSCRIBE\nid:${subId}\ndestination:${destination}\nack:auto\n\n\0`;
      this.socket.send(frame);
    }
  }

  dispatchMessage(destination, payload) {
    for (const [_, sub] of this.subscriptions.entries()) {
      if (sub.destination === destination) {
        try {
          sub.callback(payload);
        } catch (err) {
          console.error('[WebSocket] Error in subscription callback:', err);
        }
      }
    }
  }

  subscribe(destination, callback) {
    const subId = `sub-${this.subIdCounter++}`;

    if (this.connected && this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.subscriptions.set(subId, { destination, callback });
      this.sendSubscribeFrame(subId, destination);
    } else {
      this.pendingSubscriptions.push({ destination, callback, subId });
      this.connect();
    }

    return () => {
      this.subscriptions.delete(subId);
      if (this.socket && this.socket.readyState === WebSocket.OPEN && this.connected) {
        this.socket.send(`UNSUBSCRIBE\nid:${subId}\n\n\0`);
      }
    };
  }

  send(destination, body) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) {
      this.connect();
      return false;
    }
    const payloadStr = typeof body === 'string' ? body : JSON.stringify(body);
    const frame = `SEND\ndestination:${destination}\ncontent-type:application/json\n\n${payloadStr}\0`;
    this.socket.send(frame);
    return true;
  }

  onStateChange(listener) {
    this.listeners.add(listener);
    listener(this.connected);
    return () => this.listeners.delete(listener);
  }

  notifyState(isConnected) {
    for (const listener of this.listeners) {
      try {
        listener(isConnected);
      } catch (e) {}
    }
  }
}

// Singleton STOMP client instance
export const wsClient = new StompWebSocketClient();

// Auto connect upon import in browser
if (typeof window !== 'undefined') {
  wsClient.connect();
}

/**
 * Reusable Subscription Helpers
 */
export const subscribeToOrder = (orderId, callback) => {
  return wsClient.subscribe(`/topic/orders/${orderId}`, callback);
};

export const subscribeToTracking = (orderId, callback) => {
  return wsClient.subscribe(`/topic/tracking/${orderId}`, callback);
};

export const subscribeToAllTracking = (callback) => {
  return wsClient.subscribe(`/topic/tracking/all`, callback);
};

export const subscribeToAllOrders = (callback) => {
  return wsClient.subscribe(`/topic/orders/all`, callback);
};

export const subscribeToDeliveryRequests = (partnerId, callback) => {
  const unsubPartner = wsClient.subscribe(`/topic/delivery/requests/${partnerId}`, callback);
  const unsubGeneral = wsClient.subscribe(`/topic/delivery/available`, callback);
  return () => {
    unsubPartner();
    unsubGeneral();
  };
};

export const subscribeToVendorOrders = (storeId, callback) => {
  return wsClient.subscribe(`/topic/vendor/${storeId}`, callback);
};

export const sendLiveLocation = (orderId, latitude, longitude, speed = 22.0) => {
  return wsClient.send('/app/location.update', {
    orderId,
    latitude,
    longitude,
    speed,
    timestamp: Date.now(),
  });
};
