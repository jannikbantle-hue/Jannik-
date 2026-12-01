import { SubPage } from '../components/layout/Page';
import { Button } from '../components/ui/Button';
import { useSeo } from '../lib/hooks';

export default function NotFound() {
  useSeo({ title: 'Seite nicht gefunden' });
  return (
    <SubPage
      eyebrow="Fehler 404"
      title={['Diese Seite', 'gibt es nicht.']}
      intro="Der aufgerufene Link führt ins Leere. Von der Startseite aus finden Sie alle Inhalte."
    >
      <div className="flex flex-wrap gap-5">
        <Button to="/">Zur Startseite</Button>
        <Button variant="ghost" to="/insights">
          Zu den Insights
        </Button>
      </div>
    </SubPage>
  );
}
