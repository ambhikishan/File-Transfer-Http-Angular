import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class FilesDownload {
    
  
  // Inject HttpClient (using the modern inject() function or constructor)
  private http = inject(HttpClient);

  // Return an Observable of type Post[]
  getFiles(): Observable<any> {
    return this.http.get(`https://${window.location.hostname}:8080`,{withCredentials:true});
  }

  fetchFiles (path :string): Observable<any>
  {
    const queryParams = new HttpParams()
  .set('path', path);
  
    return this.http.get(`https://${window.location.hostname}:8080`,{params:queryParams, observe: 'response' ,withCredentials:true});
  }

  authenticate(user:string |null,password:string|null): Observable<any>
  {
    return this.http.post(`https://${window.location.hostname}:8080`,{user:user,password:password},{ withCredentials: true })
  }

  makeDir(path:string,dirName:string) :Observable<any>
  { const queryParams = new HttpParams()
  .set('path', path).set('dirname',dirName);
    return this.http.get(`https://${window.location.hostname}:8080/mkdir`,{params:queryParams,withCredentials:true})
  }
}


