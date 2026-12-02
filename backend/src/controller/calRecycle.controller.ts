import { Controller, Get } from '@nestjs/common';
import { RecyclingLocationsService } from '../services/recyclingLocation.service';
import { RecyclingLocation } from '../models/recyclingLocation.model';

// prefixes routes with /recycling-locations
@Controller('recycling-locations')
export class RecyclingLocationsController {
  constructor(
    private readonly recyclingLocationsService: RecyclingLocationsService,
  ) {}

  @Get()
  async getLocations(): Promise<RecyclingLocation[]> {
    return this.recyclingLocationsService.getLocations();
  }
}
