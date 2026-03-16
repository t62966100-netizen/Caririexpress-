// Gerenciamento do Google Maps
class MapManager {
    constructor() {
        this.map = null;
        this.markers = [];
        this.directionsService = null;
        this.directionsRenderer = null;
        this.userLocation = null;
        this.watchId = null;
    }
    
    // Inicializar mapa
    initMap(elementId, options = {}) {
        const defaultOptions = {
            center: { lat: -7.2300, lng: -39.3300 }, // Coordenadas padrão (Cariri)
            zoom: 13,
            styles: this.getMapStyles()
        };
        
        const mapOptions = { ...defaultOptions, ...options };
        
        this.map = new google.maps.Map(document.getElementById(elementId), mapOptions);
        this.directionsService = new google.maps.DirectionsService();
        this.directionsRenderer = new google.maps.DirectionsRenderer({
            map: this.map,
            suppressMarkers: false
        });
        
        return this.map;
    }
    
    // Estilo personalizado do mapa
    getMapStyles() {
        return [
            {
                featureType: 'all',
                elementType: 'geometry',
                stylers: [{ color: '#f5f5f5' }]
            },
            {
                featureType: 'water',
                elementType: 'geometry',
                stylers: [{ color: '#00A86B' }]
            },
            {
                featureType: 'water',
                elementType: 'labels.text.fill',
                stylers: [{ color: '#ffffff' }]
            },
            {
                featureType: 'road',
                elementType: 'geometry',
                stylers: [{ color: '#ffffff' }]
            },
            {
                featureType: 'road',
                elementType: 'labels.text.fill',
                stylers: [{ color: '#333333' }]
            },
            {
                featureType: 'poi',
                elementType: 'geometry',
                stylers: [{ color: '#e5e5e5' }]
            },
            {
                featureType: 'transit',
                elementType: 'geometry',
                stylers: [{ color: '#e5e5e5' }]
            }
        ];
    }
    
    // Obter localização do usuário
    getUserLocation() {
        return new Promise((resolve, reject) => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    position => {
                        this.userLocation = {
                            lat: position.coords.latitude,
                            lng: position.coords.longitude
                        };
                        resolve(this.userLocation);
                    },
                    error => {
                        console.error('Erro ao obter localização:', error);
                        reject(error);
                    },
                    {
                        enableHighAccuracy: true,
                        timeout: 5000,
                        maximumAge: 0
                    }
                );
            } else {
                reject(new Error('Geolocalização não suportada'));
            }
        });
    }
    
    // Centralizar mapa no usuário
    centerOnUser() {
        if (this.userLocation && this.map) {
            this.map.setCenter(this.userLocation);
            this.map.setZoom(15);
        }
    }
    
    // Adicionar marcador
    addMarker(position, options = {}) {
        const defaultOptions = {
            map: this.map,
            position: position,
            animation: google.maps.Animation.DROP
        };
        
        const markerOptions = { ...defaultOptions, ...options };
        const marker = new google.maps.Marker(markerOptions);
        
        this.markers.push(marker);
        return marker;
    }
    
    // Adicionar marcador do usuário
    addUserMarker() {
        if (this.userLocation) {
            return this.addMarker(this.userLocation, {
                icon: {
                    url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
                    scaledSize: new google.maps.Size(40, 40)
                },
                title: 'Sua localização'
            });
        }
        return null;
    }
    
    // Adicionar marcadores de entregadores
    addEntregadoresMarkers(entregadores) {
        entregadores.forEach(entregador => {
            if (entregador.location) {
                this.addMarker(entregador.location, {
                    icon: {
                        url: 'https://maps.google.com/mapfiles/ms/icons/motorbike.png',
                        scaledSize: new google.maps.Size(40, 40)
                    },
                    title: entregador.nome
                });
            }
        });
    }
    
    // Calcular rota
    calculateRoute(origin, destination, waypoints = []) {
        return new Promise((resolve, reject) => {
            const request = {
                origin: origin,
                destination: destination,
                waypoints: waypoints.map(wp => ({
                    location: wp,
                    stopover: true
                })),
                travelMode: google.maps.TravelMode.DRIVING,
                optimizeWaypoints: true
            };
            
            this.directionsService.route(request, (result, status) => {
                if (status === 'OK') {
                    this.directionsRenderer.setDirections(result);
                    resolve(result);
                } else {
                    reject(new Error(`Erro ao calcular rota: ${status}`));
                }
            });
        });
    }
    
    // Limpar rota
    clearRoute() {
        this.directionsRenderer.setDirections({ routes: [] });
    }
    
    // Remover todos os marcadores
    clearMarkers() {
        this.markers.forEach(marker => marker.setMap(null));
        this.markers = [];
    }
    
    // Buscar endereço
    geocodeAddress(address) {
        return new Promise((resolve, reject) => {
            const geocoder = new google.maps.Geocoder();
            geocoder.geocode({ address: address }, (results, status) => {
                if (status === 'OK') {
                    resolve(results[0].geometry.location);
                } else {
                    reject(new Error(`Erro ao geocodificar: ${status}`));
                }
            });
        });
    }
    
    // Obter endereço a partir de coordenadas
    reverseGeocode(lat, lng) {
        return new Promise((resolve, reject) => {
            const geocoder = new google.maps.Geocoder();
            geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                if (status === 'OK') {
                    resolve(results[0].formatted_address);
                } else {
                    reject(new Error(`Erro ao reverse geocodificar: ${status}`));
                }
            });
        });
    }
    
    // Calcular distância e tempo entre dois pontos
    calculateDistanceMatrix(origins, destinations) {
        return new Promise((resolve, reject) => {
            const service = new google.maps.DistanceMatrixService();
            service.getDistanceMatrix(
                {
                    origins: origins,
                    destinations: destinations,
                    travelMode: google.maps.TravelMode.DRIVING,
                    unitSystem: google.maps.UnitSystem.METRIC
                },
                (response, status) => {
                    if (status === 'OK') {
                        resolve(response);
                    } else {
                        reject(new Error(`Erro na matriz de distância: ${status}`));
                    }
                }
            );
        });
    }
    
    // Rastrear localização em tempo real
    watchLocation(callback) {
        if (navigator.geolocation) {
            this.watchId = navigator.geolocation.watchPosition(
                position => {
                    this.userLocation = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    callback(this.userLocation);
                },
                error => console.error('Erro ao rastrear:', error),
                {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0
                }
            );
        }
    }
    
    // Parar rastreamento
    stopWatchingLocation() {
        if (this.watchId) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }
    }
    
    // Desenhar polígono (área de cobertura)
    drawPolygon(paths, options = {}) {
        const defaultOptions = {
            map: this.map,
            paths: paths,
            strokeColor: '#00A86B',
            strokeOpacity: 0.8,
            strokeWeight: 2,
            fillColor: '#00A86B',
            fillOpacity: 0.35
        };
        
        const polygonOptions = { ...defaultOptions, ...options };
        return new google.maps.Polygon(polygonOptions);
    }
    
    // Criar heatmap
    createHeatmap(points) {
        const heatmapData = points.map(point => ({
            location: new google.maps.LatLng(point.lat, point.lng),
            weight: point.weight || 1
        }));
        
        return new google.maps.visualization.HeatmapLayer({
            data: heatmapData,
            map: this.map,
            radius: 50
        });
    }
    
    // Verificar se ponto está dentro de área
    isPointInPolygon(point, polygon) {
        return google.maps.geometry.poly.containsLocation(
            new google.maps.LatLng(point.lat, point.lng),
            polygon
        );
    }
}