import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { repository } from '@/lib/db/repository';
import { SiteContentSchema } from '@/lib/types';

export async function GET() {
  try {
    const content = await repository.getSiteContent();
    return NextResponse.json(content);
  } catch (error) {
    console.error('GET /api/content error:', error);
    return NextResponse.json(
      { error: 'Не удалось загрузить контент сайта' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
    }

    const body = await request.json();
    const parsed = SiteContentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Некорректная структура контента сайта',
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const updated = await repository.updateSiteContent(parsed.data);
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/content error:', error);
    return NextResponse.json(
      { error: 'Не удалось сохранить контент сайта' },
      { status: 500 }
    );
  }
}
