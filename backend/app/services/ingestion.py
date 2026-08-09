from abc import ABC, abstractmethod
from typing import List, Dict, Any

class OpportunityIngestionService(ABC):
    """
    Abstract interface for future external opportunity integrations
    (e.g., Unstop, Devpost, Hackerearth, Kaggle, university RSS feeds).
    """

    @abstractmethod
    def fetch_raw_opportunities(self, source_name: str) -> List[Dict[str, Any]]:
        """Fetch raw payload from external API or RSS feed"""
        pass

    @abstractmethod
    def transform_to_schema(self, raw_item: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize external schema to Talentra Opportunity schema"""
        pass

    @abstractmethod
    def ingest_opportunities(self, db_session) -> int:
        """Process, validate eligibility fields, and persist to database"""
        pass
