import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getProfilePhotoUrl, getUploadedFiles } from '@/integrations/supabase/util/skipper';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

/**
 * A component to test the URL caching implementation
 * This allows us to verify that subsequent requests for the same resources use the cache
 */
const CacheTest: React.FC = () => {
  const [userId, setUserId] = useState<string>('');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(null);
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [requestTimes, setRequestTimes] = useState<{ [key: string]: number }>({
    profilePhoto: 0,
    filesList: 0
  });

  // Function to fetch profile photo
  const fetchProfilePhoto = async () => {
    setLoading(true);
    const startTime = performance.now();
    
    try {
      const url = await getProfilePhotoUrl(userId);
      setProfilePhotoUrl(url);
      
      const endTime = performance.now();
      setRequestTimes(prev => ({
        ...prev,
        profilePhoto: endTime - startTime
      }));
    } catch (error) {
      console.error('Error fetching profile photo:', error);
    }
    
    setLoading(false);
  };

  // Function to fetch files list
  const fetchFilesList = async () => {
    setLoading(true);
    const startTime = performance.now();
    
    try {
      const filesList = await getUploadedFiles(userId);
      setFiles(filesList || []);
      
      const endTime = performance.now();
      setRequestTimes(prev => ({
        ...prev,
        filesList: endTime - startTime
      }));
    } catch (error) {
      console.error('Error fetching files list:', error);
    }
    
    setLoading(false);
  };

  // Function to clear the console
  const clearConsole = () => {
    console.clear();
    console.log('Console cleared - ready for new cache debug logs');
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Cache Testing Tool</h1>
      
      <div className="mb-6">
        <label className="block mb-2">User ID:</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="border rounded px-3 py-2 w-full"
            placeholder="Enter user ID"
          />
          <Button onClick={clearConsole}>Clear Console</Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Photo Card */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Photo Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center gap-4">
              {profilePhotoUrl && (
                <Avatar className="w-24 h-24">
                  <AvatarImage src={profilePhotoUrl} />
                  <AvatarFallback>User</AvatarFallback>
                </Avatar>
              )}
              
              <div className="text-sm">
                Request time: {requestTimes.profilePhoto.toFixed(2)}ms
                {requestTimes.profilePhoto < 50 && requestTimes.profilePhoto > 0 && (
                  <span className="text-green-500 ml-2">(Likely from cache)</span>
                )}
              </div>
              
              <Button onClick={fetchProfilePhoto} disabled={!userId || loading}>
                {loading ? 'Loading...' : 'Fetch Profile Photo'}
              </Button>
              
              <div className="text-sm text-gray-500 mt-2">
                Click multiple times to test caching
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Files List Card */}
        <Card>
          <CardHeader>
            <CardTitle>Files List Test</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4">
              <div className="text-sm">
                Found {files.length} files
                <br />
                Request time: {requestTimes.filesList.toFixed(2)}ms
                {requestTimes.filesList < 50 && requestTimes.filesList > 0 && (
                  <span className="text-green-500 ml-2">(Likely from cache)</span>
                )}
              </div>
              
              <Button onClick={fetchFilesList} disabled={!userId || loading}>
                {loading ? 'Loading...' : 'Fetch Files List'}
              </Button>
              
              <div className="text-sm text-gray-500">
                Click multiple times to test caching
              </div>
              
              {files.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-medium mb-2">Files:</h3>
                  <ul className="text-sm">
                    {files.map((file, index) => (
                      <li key={index} className="mb-1">
                        {file.name} ({(file.metadata?.size / 1024).toFixed(2)} KB)
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="mt-6 p-4 bg-gray-100 rounded">
        <h2 className="font-medium mb-2">Testing Instructions:</h2>
        <ol className="list-decimal pl-5 space-y-2">
          <li>Enter a valid user ID</li>
          <li>Open your browser's developer console (F12 or Cmd+Option+I)</li>
          <li>Click "Fetch Profile Photo" or "Fetch Files List" button</li>
          <li>Observe the request time and console logs</li>
          <li>Click the same button again - you should see cache hit logs in the console and faster response times</li>
          <li>Try different user IDs to test cache misses</li>
        </ol>
      </div>
    </div>
  );
};

export default CacheTest;
