require('dotenv').config();
const express = require('express');
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');

const databaseUrl = process.env.DATABASE_URL || 'file:./travel.db';
console.log('Connecting to database:', databaseUrl);

const adapter = new PrismaBetterSqlite3({
  url: databaseUrl,
});
const prisma = new PrismaClient({ adapter });
const app = express();

app.use(express.json());

// ==================== CLIENTS ENDPOINTS ====================

// Get all clients
app.get('/clients', async (req, res) => {
  try {
    const clients = await prisma.client.findMany({
      include: {
        reservations: {
          include: {
            voyage: true
          }
        }
      },
      orderBy: {
        nom: 'asc'
      }
    });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get client by ID
app.get('/clients/:id', async (req, res) => {
  try {
    const client = await prisma.client.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        reservations: {
          include: {
            voyage: true,
            staff: true
          },
          orderBy: {
            date_reservation: 'desc'
          }
        }
      }
    });
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new client
app.post('/clients', async (req, res) => {
  try {
    const client = await prisma.client.create({
      data: {
        ...req.body,
        date_naissance: new Date(req.body.date_naissance)
      }
    });
    res.status(201).json(client);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update client
app.put('/clients/:id', async (req, res) => {
  try {
    const client = await prisma.client.update({
      where: { id: Number(req.params.id) },
      data: {
        ...req.body,
        date_naissance: req.body.date_naissance ? new Date(req.body.date_naissance) : undefined
      }
    });
    res.json(client);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete client
app.delete('/clients/:id', async (req, res) => {
  try {
    await prisma.client.delete({
      where: { id: Number(req.params.id) }
    });
    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Search clients
app.get('/clients/search/:query', async (req, res) => {
  try {
    const clients = await prisma.client.findMany({
      where: {
        OR: [
          { nom: { contains: req.params.query } },
          { prenom: { contains: req.params.query } },
          { email: { contains: req.params.query } },
          { cin: { contains: req.params.query } },
          { telephone: { contains: req.params.query } }
        ]
      },
      include: {
        reservations: {
          take: 3,
          orderBy: {
            date_reservation: 'desc'
          }
        }
      }
    });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get client by CIN
app.get('/clients/cin/:cin', async (req, res) => {
  try {
    const client = await prisma.client.findUnique({
      where: { cin: req.params.cin },
      include: {
        reservations: {
          include: {
            voyage: true
          }
        }
      }
    });
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== STAFF ENDPOINTS ====================

// Get all staff
app.get('/staff', async (req, res) => {
  try {
    const staff = await prisma.staff.findMany({
      include: {
        reservations: {
          include: {
            client: true,
            voyage: true
          }
        }
      },
      orderBy: {
        nom: 'asc'
      }
    });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get staff by ID
app.get('/staff/:id', async (req, res) => {
  try {
    const staff = await prisma.staff.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        reservations: {
          include: {
            client: true,
            voyage: true
          },
          orderBy: {
            date_reservation: 'desc'
          }
        }
      }
    });
    if (!staff) {
      return res.status(404).json({ error: 'Staff not found' });
    }
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new staff
app.post('/staff', async (req, res) => {
  try {
    const staff = await prisma.staff.create({
      data: {
        ...req.body,
        date_embauche: new Date(req.body.date_embauche)
      }
    });
    res.status(201).json(staff);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update staff
app.put('/staff/:id', async (req, res) => {
  try {
    const staff = await prisma.staff.update({
      where: { id: Number(req.params.id) },
      data: {
        ...req.body,
        date_embauche: req.body.date_embauche ? new Date(req.body.date_embauche) : undefined
      }
    });
    res.json(staff);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete staff
app.delete('/staff/:id', async (req, res) => {
  try {
    await prisma.staff.delete({
      where: { id: Number(req.params.id) }
    });
    res.json({ message: 'Staff deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Toggle staff active status
app.patch('/staff/:id/toggle', async (req, res) => {
  try {
    const staff = await prisma.staff.findUnique({
      where: { id: Number(req.params.id) }
    });
    
    const updated = await prisma.staff.update({
      where: { id: Number(req.params.id) },
      data: {
        actif: !staff.actif
      }
    });
    
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get staff by role
app.get('/staff/role/:role', async (req, res) => {
  try {
    const staff = await prisma.staff.findMany({
      where: {
        role: req.params.role,
        actif: true
      }
    });
    res.json(staff);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== VOYAGES ENDPOINTS ====================

// Get all voyages
app.get('/voyages', async (req, res) => {
  try {
    const voyages = await prisma.voyage.findMany({
      include: {
        reservations: {
          include: {
            client: true
          }
        }
      },
      orderBy: {
        date_depart: 'asc'
      }
    });
    res.json(voyages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get voyage by ID
app.get('/voyages/:id', async (req, res) => {
  try {
    const voyage = await prisma.voyage.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        reservations: {
          include: {
            client: true,
            staff: true
          },
          orderBy: {
            date_reservation: 'desc'
          }
        }
      }
    });
    if (!voyage) {
      return res.status(404).json({ error: 'Voyage not found' });
    }
    res.json(voyage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new voyage
app.post('/voyages', async (req, res) => {
  try {
    const voyage = await prisma.voyage.create({
      data: {
        ...req.body,
        date_depart: new Date(req.body.date_depart),
        date_retour: new Date(req.body.date_retour),
        places_disponibles: req.body.places_totales // Initially equal to total places
      }
    });
    res.status(201).json(voyage);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update voyage
app.put('/voyages/:id', async (req, res) => {
  try {
    const voyage = await prisma.voyage.update({
      where: { id: Number(req.params.id) },
      data: {
        ...req.body,
        date_depart: req.body.date_depart ? new Date(req.body.date_depart) : undefined,
        date_retour: req.body.date_retour ? new Date(req.body.date_retour) : undefined
      }
    });
    res.json(voyage);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete voyage
app.delete('/voyages/:id', async (req, res) => {
  try {
    await prisma.voyage.delete({
      where: { id: Number(req.params.id) }
    });
    res.json({ message: 'Voyage deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get voyages by destination
app.get('/voyages/destination/:query', async (req, res) => {
  try {
    const voyages = await prisma.voyage.findMany({
      where: {
        destination: {
          contains: req.params.query
        },
        places_disponibles: {
          gt: 0
        }
      },
      orderBy: {
        date_depart: 'asc'
      }
    });
    res.json(voyages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get voyages by type
app.get('/voyages/type/:type', async (req, res) => {
  try {
    const voyages = await prisma.voyage.findMany({
      where: {
        type_voyage: req.params.type,
        places_disponibles: {
          gt: 0
        }
      },
      orderBy: {
        date_depart: 'asc'
      }
    });
    res.json(voyages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get voyages by date range
app.get('/voyages/range/:start/:end', async (req, res) => {
  try {
    const voyages = await prisma.voyage.findMany({
      where: {
        date_depart: {
          gte: new Date(req.params.start)
        },
        date_retour: {
          lte: new Date(req.params.end)
        },
        places_disponibles: {
          gt: 0
        }
      },
      orderBy: {
        date_depart: 'asc'
      }
    });
    res.json(voyages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available voyages (with places available)
app.get('/voyages/available/all', async (req, res) => {
  try {
    const voyages = await prisma.voyage.findMany({
      where: {
        places_disponibles: {
          gt: 0
        },
        date_depart: {
          gt: new Date()
        }
      },
      orderBy: {
        date_depart: 'asc'
      }
    });
    res.json(voyages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RESERVATIONS ENDPOINTS ====================

// Get all reservations
app.get('/reservations', async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      include: {
        client: true,
        voyage: true,
        staff: true
      },
      orderBy: {
        date_reservation: 'desc'
      }
    });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get reservation by ID
app.get('/reservations/:id', async (req, res) => {
  try {
    const reservation = await prisma.reservation.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        client: true,
        voyage: true,
        staff: true
      }
    });
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json(reservation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new reservation
app.post('/reservations', async (req, res) => {
  try {
    const { clientId, voyageId, nombre_personnes, staffId } = req.body;
    
    // Check voyage availability
    const voyage = await prisma.voyage.findUnique({
      where: { id: voyageId }
    });
    
    if (!voyage) {
      return res.status(404).json({ error: 'Voyage not found' });
    }
    
    if (voyage.places_disponibles < nombre_personnes) {
      return res.status(400).json({ 
        error: 'Not enough places available',
        available: voyage.places_disponibles,
        requested: nombre_personnes
      });
    }
    
    // Create reservation and update available places in a transaction
    const result = await prisma.$transaction([
      prisma.reservation.create({
        data: {
          clientId,
          voyageId,
          staffId: staffId || null,
          nombre_personnes,
          statut: 'en_attente'
        },
        include: {
          client: true,
          voyage: true,
          staff: true
        }
      }),
      prisma.voyage.update({
        where: { id: voyageId },
        data: {
          places_disponibles: voyage.places_disponibles - nombre_personnes
        }
      })
    ]);
    
    res.status(201).json(result[0]);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update reservation
app.put('/reservations/:id', async (req, res) => {
  try {
    const reservation = await prisma.reservation.update({
      where: { id: Number(req.params.id) },
      data: {
        nombre_personnes: req.body.nombre_personnes,
        staffId: req.body.staffId,
        statut: req.body.statut
      },
      include: {
        client: true,
        voyage: true,
        staff: true
      }
    });
    res.json(reservation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update reservation status
app.patch('/reservations/:id/status', async (req, res) => {
  try {
    const { statut } = req.body;
    const reservation = await prisma.reservation.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        voyage: true
      }
    });
    
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    
    // Handle cancellation - restore available places
    if (statut === 'annulee' && reservation.statut !== 'annulee') {
      await prisma.$transaction([
        prisma.reservation.update({
          where: { id: Number(req.params.id) },
          data: { statut }
        }),
        prisma.voyage.update({
          where: { id: reservation.voyageId },
          data: {
            places_disponibles: reservation.voyage.places_disponibles + reservation.nombre_personnes
          }
        })
      ]);
    } else {
      await prisma.reservation.update({
        where: { id: Number(req.params.id) },
        data: { statut }
      });
    }
    
    const updated = await prisma.reservation.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        client: true,
        voyage: true,
        staff: true
      }
    });
    
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Confirm reservation
app.patch('/reservations/:id/confirm', async (req, res) => {
  try {
    const reservation = await prisma.reservation.update({
      where: { id: Number(req.params.id) },
      data: { statut: 'confirmee' },
      include: {
        client: true,
        voyage: true,
        staff: true
      }
    });
    res.json(reservation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Cancel reservation
app.patch('/reservations/:id/cancel', async (req, res) => {
  try {
    const reservation = await prisma.reservation.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        voyage: true
      }
    });
    
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    
    // Restore available places
    const result = await prisma.$transaction([
      prisma.reservation.update({
        where: { id: Number(req.params.id) },
        data: { statut: 'annulee' },
        include: {
          client: true,
          voyage: true,
          staff: true
        }
      }),
      prisma.voyage.update({
        where: { id: reservation.voyageId },
        data: {
          places_disponibles: reservation.voyage.places_disponibles + reservation.nombre_personnes
        }
      })
    ]);
    
    res.json(result[0]);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete reservation
app.delete('/reservations/:id', async (req, res) => {
  try {
    const reservation = await prisma.reservation.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        voyage: true
      }
    });
    
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    
    // Restore available places if reservation wasn't cancelled
    if (reservation.statut !== 'annulee') {
      await prisma.$transaction([
        prisma.reservation.delete({
          where: { id: Number(req.params.id) }
        }),
        prisma.voyage.update({
          where: { id: reservation.voyageId },
          data: {
            places_disponibles: reservation.voyage.places_disponibles + reservation.nombre_personnes
          }
        })
      ]);
    } else {
      await prisma.reservation.delete({
        where: { id: Number(req.params.id) }
      });
    }
    
    res.json({ message: 'Reservation deleted successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get reservations by client
app.get('/clients/:clientId/reservations', async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: {
        clientId: Number(req.params.clientId)
      },
      include: {
        voyage: true,
        staff: true
      },
      orderBy: {
        date_reservation: 'desc'
      }
    });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get reservations by voyage
app.get('/voyages/:voyageId/reservations', async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: {
        voyageId: Number(req.params.voyageId)
      },
      include: {
        client: true,
        staff: true
      },
      orderBy: {
        date_reservation: 'desc'
      }
    });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get reservations by status
app.get('/reservations/status/:status', async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: {
        statut: req.params.status
      },
      include: {
        client: true,
        voyage: true,
        staff: true
      },
      orderBy: {
        date_reservation: 'desc'
      }
    });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get reservations by date range
app.get('/reservations/range/:start/:end', async (req, res) => {
  try {
    const reservations = await prisma.reservation.findMany({
      where: {
        date_reservation: {
          gte: new Date(req.params.start),
          lte: new Date(req.params.end)
        }
      },
      include: {
        client: true,
        voyage: true,
        staff: true
      },
      orderBy: {
        date_reservation: 'asc'
      }
    });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== DASHBOARD / STATS ENDPOINTS ====================

// Get dashboard statistics
app.get('/dashboard/stats', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [
      totalClients,
      totalStaff,
      totalVoyages,
      totalReservations,
      confirmedReservations,
      pendingReservations,
      upcomingVoyages,
      totalRevenue,
      popularDestinations
    ] = await Promise.all([
      prisma.client.count(),
      prisma.staff.count({
        where: { actif: true }
      }),
      prisma.voyage.count(),
      prisma.reservation.count(),
      prisma.reservation.count({
        where: { statut: 'confirmee' }
      }),
      prisma.reservation.count({
        where: { statut: 'en_attente' }
      }),
      prisma.voyage.count({
        where: {
          date_depart: {
            gt: today
          }
        }
      }),
      prisma.reservation.aggregate({
        where: {
          statut: 'confirmee'
        },
        _sum: {
          nombre_personnes: true
        }
      }),
      prisma.reservation.groupBy({
        by: ['voyageId'],
        _count: {
          id: true
        },
        orderBy: {
          _count: {
            id: 'desc'
          }
        },
        take: 5
      })
    ]);
    
    // Get voyage details for popular destinations
    const popularWithDetails = await Promise.all(
      popularDestinations.map(async (item) => {
        const voyage = await prisma.voyage.findUnique({
          where: { id: item.voyageId }
        });
        return {
          destination: voyage.destination,
          reservationsCount: item._count.id
        };
      })
    );
    
    // Get reservations by status for chart
    const reservationsByStatus = await prisma.reservation.groupBy({
      by: ['statut'],
      _count: {
        id: true
      }
    });
    
    // Get voyages by type
    const voyagesByType = await prisma.voyage.groupBy({
      by: ['type_voyage'],
      _count: {
        id: true
      }
    });
    
    res.json({
      totalClients,
      totalStaff,
      totalVoyages,
      totalReservations,
      confirmedReservations,
      pendingReservations,
      upcomingVoyages,
      estimatedRevenue: totalRevenue._sum.nombre_personnes ? totalRevenue._sum.nombre_personnes * 100 : 0, // Average price estimation
      popularDestinations: popularWithDetails,
      reservationsByStatus: reservationsByStatus.map(item => ({
        status: item.statut,
        count: item._count.id
      })),
      voyagesByType: voyagesByType.map(item => ({
        type: item.type_voyage,
        count: item._count.id
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Travel agency management server running on http://localhost:${PORT}`);
});