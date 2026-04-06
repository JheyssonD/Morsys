import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Location {
  code: string;
  name: string;
}

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private apiUrl = '/api/locations';
  private http = inject(HttpClient);

  getLocations(): Observable<Location[]> {
    return this.http.get<Location[]>(this.apiUrl);
  }
}
