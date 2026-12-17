import sys
import unittest
from pathlib import Path


PIPELINE_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PIPELINE_DIR))

from draft import ArticleDrafter, pillar_brief  # noqa: E402


class DraftPillarTests(unittest.TestCase):
    def test_pillar_briefs_replace_the_local_only_voice(self):
        self.assertIn('DOI', pillar_brief('psychology'))
        self.assertIn('general information, not personal advice', pillar_brief('money'))
        self.assertIn('surprising fact', pillar_brief('facts'))
        self.assertNotIn('local-news publication', pillar_brief('technology'))

    def test_prompt_uses_the_pillar_and_bans_dashes(self):
        prompt = ArticleDrafter()._build_prompt(
            'TFSA contribution room',
            [{'title': 'CRA', 'url': 'https://www.canada.ca/en/revenue-agency', 'snippet': 'Annual limit.'}],
            'money',
        )
        self.assertIn('general information, not personal advice', prompt)
        self.assertNotIn('Lower Mainland local-news publication', prompt)
        self.assertIn('do not use em dashes or en dashes', prompt.lower())


if __name__ == '__main__':
    unittest.main()
