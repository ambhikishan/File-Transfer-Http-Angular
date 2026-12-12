import { Component , inject, OnInit,ChangeDetectorRef, HostListener, ViewChild, ElementRef} from '@angular/core';
import {  FilesDownload } from '../files';
import { CommonModule, NgClass, NgFor } from '@angular/common';
import { every } from 'rxjs';
import { HttpEventType, HttpResponse } from '@angular/common/http';
import { UploadService } from '../upload';
@Component({
  selector: 'file-system',
  imports: [CommonModule],
  templateUrl: './file-system.html',
  styleUrl: './file-system.css',
 
})
export class FileSystem implements OnInit{
isUploading = false;
uploadProgress = 0;

currentPath = ''

@ViewChild('folderInput') folderInput!: ElementRef<HTMLInputElement>;

  isNewFolderOpen = false;
  // ... your existing properties

  openNewFolderModal(): void {
    this.isNewFolderOpen = true;
    setTimeout(() => {
      this.folderInput?.nativeElement.focus();
    }, 0);
  }

  cancelNewFolder(): void {
    this.isNewFolderOpen = false;
  }

  confirmNewFolder(rawName: string): void {
    const folderName = rawName.trim();
    if (!folderName) {
      return; // Prevent submitting blank names
    }

    console.log('New folder name:', folderName);
    // Pass folderName to your backend service or update foldersAndFiles here
    this.mkDir(this.currentPath,folderName);

    this.isNewFolderOpen = false;
  }
mkDir(path:string,dirName:string) {
this.dataService.makeDir(path,dirName).subscribe(res=>{
  console.log("req for dir")
  console.log(res)
  this.fetchFiles(this.currentPath);
  this.cdr.detectChanges();
})
}

//video player variables
activeVideoUrl: string | null = null;
activeVideoName: string = '';
// Dragging state
  isDragging = false;
  posX = 0;
  posY = 0;
  private startX = 0;
  private startY = 0;

  // Call this inside fetchFiles(f) when a video file is clicked
  openVideo(fileName: string, url: string) {
    this.activeVideoName = fileName;
    this.activeVideoUrl = url;
  }

  closeVideo() {
    this.activeVideoUrl = null;
    this.activeVideoName = '';
    this.posX = 0;
    this.posY = 0;
  }

  startDrag(event: MouseEvent) {
    this.isDragging = true;
    this.startX = event.clientX - this.posX;
    this.startY = event.clientY - this.posY;
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;
    this.posX = event.clientX - this.startX;
    this.posY = event.clientY - this.startY;
  }

  @HostListener('document:mouseup')
  onMouseUp() {
    this.isDragging = false;
  }


login()
{
  let user = window.prompt('user:');
  let password = window.prompt("password:");
  this.dataService.authenticate(user,password).subscribe(data=>{
    console.log(data);
this.dataService.getFiles().subscribe(data =>{
    
    for(let d of data)
    {
      this.foldersAndFiles.push(d.replace(/\\/g, "/"));
    }
    this.currentPath = 'C:/'
    this.cdr.detectChanges();
  })
  });
}





onFileSelected(event: Event) {
console.log(event)
let target = event.target as HTMLInputElement

let fileList : FileList | null = target.files;

if(fileList != null)
{
  this.uploadFile(fileList[0])
}
target.value = '';

}
  uploadFile(file: File) {
    this.isUploading = true;
    this.uploadProgress = 0;

    this.uploadService.uploadFileStream(file,this.currentPath).subscribe({
      next: (event: any) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          this.uploadProgress = Math.round((100 * event.loaded) / event.total);
          this.cdr.detectChanges();
        } 
        else if (event instanceof HttpResponse) {
          this.isUploading = false;
          
          // IMPORTANT: Refresh the folder view so the new file appears!
          if (this.currentPath) {
             this.fetchFiles(this.currentPath);
          }
        }
      },
      error: (err: any) => {
        console.error("Upload failed", err);
        this.isUploading = false;
        this.cdr.detectChanges();
        
      }
    });
  }


private dataService = inject(FilesDownload);

foldersAndFiles : Array<string> = [];
constructor(private cdr : ChangeDetectorRef, private uploadService : UploadService)
{

}

ngOnInit(): void {
  this.login();
  
}

 fetchFiles(event:any)
{     let params = new URLSearchParams({
  'path':event
});
  fetch(`https://${window.location.hostname}:8080?${params}`,{method:'GET',credentials:'include'}).then(async (res:any) => {
    let contentType = res.headers.get('Content-Type') || '';
    if (contentType.includes('application/json')) { 
      const data = await res.json();
      // console.log('JSON response:', data);
      this.foldersAndFiles.length = 0;
     for(let d of data)
    {
      this.foldersAndFiles.push(d.replace(/\\/g, "/"));
    }
    this.currentPath = event.replace(/\\/g, "/");
    this.cdr.detectChanges();
      // handle your JSON data here
    } 
    
    else if(contentType.includes('video/'))
    {
      this.activeVideoUrl = `https://${window.location.hostname}:8080?${params}`
    }

    else {
      
      window.location.href = `https://${window.location.hostname}:8080?${params}`;

      
  }
})


}
}