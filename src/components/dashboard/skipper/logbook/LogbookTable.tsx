// @ts-nocheck

import React from "react";
import { format } from "date-fns";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { LogEntry } from "./types";

interface LogbookTableProps {
  logEntries: LogEntry[];
}

const LogbookTable = ({ logEntries }: LogbookTableProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Voyage Records</CardTitle>
        <CardDescription>
          <span className="font-medium text-amber-600">Important:</span> Every trip must be logged to maintain accurate records and certifications.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Vessel</TableHead>
                <TableHead className="text-right">Distance</TableHead>
                <TableHead className="text-right">Engine Hours</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">
                    {format(entry.date, "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    {entry.departurePort} to {entry.arrivalPort}
                  </TableCell>
                  <TableCell>
                    {entry.vesselName} ({entry.vesselType}, {entry.vesselLength}ft)
                  </TableCell>
                  <TableCell className="text-right">{entry.nauticalMiles} nm</TableCell>
                  <TableCell className="text-right">{entry.engineHours} hrs</TableCell>
                </TableRow>
              ))}
              {logEntries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-muted-foreground">
                    No voyages recorded yet. Click "Log New Voyage" to add your first entry.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default LogbookTable;
