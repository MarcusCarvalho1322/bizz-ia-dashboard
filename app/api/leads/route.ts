
import { NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const limit = 50;

    let query = `
    SELECT * FROM multas_ibama 
    WHERE valor > 20000000 
  `;

    const values: any[] = [];

    if (search) {
        query += ` AND (infrator ILIKE $1 OR municipio ILIKE $1) `;
        values.push(`%${search}%`);
    }

    query += ` ORDER BY valor DESC LIMIT ${limit}`;

    try {
        const client = await pool.connect();

        const res = await client.query(query, values);

        // Quick stats for the specialized counter
        const statsRes = await client.query('SELECT COUNT(*) as count, SUM(valor) as total FROM multas_ibama WHERE valor > 100000');

        client.release();

        return NextResponse.json({
            leads: res.rows,
            stats: {
                count: parseInt(statsRes.rows[0].count),
                total: parseFloat(statsRes.rows[0].total)
            }
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Database Error' }, { status: 500 });
    }
}
