import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import type { ReportDoc as BaseReportDoc } from '../managers/ReportsDataManager';

type ReportDoc = BaseReportDoc & { approved?: boolean; approvalStatus?: 'Pending' | 'Approved' | 'Rejected' };

export default function ReportsList({ loading, reports, reviewFilter, setReviewFilter, decisionFilters, setDecisionFilters, sort, setSort, onMarkReviewed, onDelete, refreshing, onRefresh, onEndReached, loadingMore, onApprove, onReject, onOpen }:{
  loading: boolean;
  reports: ReportDoc[];
  reviewFilter: 'all'|'to_review'|'reviewed';
  setReviewFilter: (s: 'all'|'to_review'|'reviewed')=>void;
  decisionFilters: { pending: boolean; approved: boolean; rejected: boolean };
  setDecisionFilters: (d: { pending: boolean; approved: boolean; rejected: boolean })=>void;
  sort: 'newest'|'oldest';
  setSort: (s: 'newest'|'oldest')=>void;
  onMarkReviewed: (id:string)=>void;
  onDelete: (id:string)=>void;
  refreshing: boolean;
  onRefresh: ()=>void;
  onEndReached: ()=>void;
  loadingMore?: boolean;
  onApprove: (id:string)=>void;
  onReject: (id:string)=>void;
  onOpen: (r: ReportDoc)=>void;
}){
  const Chip = ({ label, active, onPress, activeBg, inactiveBg, activeColor, inactiveColor }:{ label:string; active:boolean; onPress:()=>void; activeBg:string; inactiveBg:string; activeColor:string; inactiveColor:string; }) => (
    <TouchableOpacity onPress={onPress} style={{ paddingVertical: 8, paddingHorizontal: 12, borderRadius: 999, backgroundColor: active ? activeBg : inactiveBg, marginRight: 8, marginBottom: 8, borderWidth: active ? 0 : 1, borderColor: '#E5E7EB' }}>
      <Text style={{ fontWeight: '800', color: active ? activeColor : inactiveColor }}>{label}</Text>
    </TouchableOpacity>
  );

  const Header = () => (
    <View>
      {/* Row 1: Review filters (All + segmented control) */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <Chip label="All" active={reviewFilter==='all'} onPress={() => { setReviewFilter('all'); setDecisionFilters({ pending: true, approved: true, rejected: true }); }} activeBg="#111827" inactiveBg="#FFFFFF" activeColor="#FFFFFF" inactiveColor="#111827" />
        {/* Segmented control: To be reviewed (gray) | Reviewed (blue) */}
        <View style={{ flexDirection: 'row', borderRadius: 999, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#F9FAFB', overflow: 'hidden', marginLeft: 4 }}>
          {/* To be reviewed segment */}
          <TouchableOpacity
            onPress={() => { setReviewFilter('to_review'); setDecisionFilters({ pending: true, approved: false, rejected: false }); }}
            style={{ paddingVertical: 8, paddingHorizontal: 12, backgroundColor: reviewFilter==='to_review' ? '#F3F4F6' : 'transparent' }}
          >
            <Text style={{ fontWeight: '800', color: reviewFilter==='to_review' ? '#6B7280' : '#6B7280' }}>To be reviewed</Text>
          </TouchableOpacity>
          {/* Reviewed segment */}
          <TouchableOpacity
            onPress={() => { setReviewFilter('reviewed'); setDecisionFilters({ pending: true, approved: true, rejected: true }); }}
            style={{ paddingVertical: 8, paddingHorizontal: 12, backgroundColor: reviewFilter==='reviewed' ? '#1E3A8A' : 'transparent' }}
          >
            <Text style={{ fontWeight: '800', color: reviewFilter==='reviewed' ? '#FFFFFF' : '#1E3A8A' }}>Reviewed</Text>
          </TouchableOpacity>
        </View>
      </View>
      {/* Row 2: Decision filters (multi-select) + Sort toggle */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        {/* Decision chips */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          <Chip label="Pending" active={decisionFilters.pending} onPress={() => {
            const next = { ...decisionFilters, pending: !decisionFilters.pending };
            if (!next.pending && !next.approved && !next.rejected) { next.pending = true; }
            setDecisionFilters(next);
          }} activeBg="#F3F4F6" inactiveBg="#FFFFFF" activeColor="#6B7280" inactiveColor="#6B7280" />
          <Chip label="Approved" active={decisionFilters.approved} onPress={() => {
            const next = { ...decisionFilters, approved: !decisionFilters.approved };
            if (!next.pending && !next.approved && !next.rejected) { next.approved = true; }
            setDecisionFilters(next);
          }} activeBg="#065F46" inactiveBg="#ECFDF5" activeColor="#FFFFFF" inactiveColor="#065F46" />
          <Chip label="Rejected" active={decisionFilters.rejected} onPress={() => {
            const next = { ...decisionFilters, rejected: !decisionFilters.rejected };
            if (!next.pending && !next.approved && !next.rejected) { next.rejected = true; }
            setDecisionFilters(next);
          }} activeBg="#991B1B" inactiveBg="#FEF2F2" activeColor="#FFFFFF" inactiveColor="#991B1B" />
        </View>
        <View style={{ flex: 1 }} />
        {/* Single sort toggle button: flips arrows + direction */}
        <TouchableOpacity
          accessibilityLabel="Toggle sort order"
          onPress={() => setSort(sort === 'newest' ? 'oldest' : 'newest')}
          style={{ marginLeft: 8, padding: 8, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E5E7EB' }}
        >
          <Icon name={sort === 'newest' ? 'arrow-down' : 'arrow-up'} size={16} color={'#111827'} />
        </TouchableOpacity>
      </View>
      {loading ? <ActivityIndicator /> : null}
    </View>
  );

  return (
    <FlatList
      data={reports}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={<Header />}
      refreshing={refreshing}
      onRefresh={onRefresh}
      onEndReachedThreshold={0.3}
      onEndReached={onEndReached}
      renderItem={({ item: r }) => (
        <TouchableOpacity onPress={() => onOpen(r)} activeOpacity={0.9} style={{ backgroundColor: '#fff', borderRadius: 10, padding: 12, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {(() => {
                const ap = (r.approvalStatus || '').toLowerCase();
                const st = (r.status || '').toLowerCase();
                const pending = ap === 'pending' || (!ap && (st === '' || st === 'to review' || st === 'to be reviewed' || st === 'pending'));
                const isApproved = ap === 'approved' || (!ap && r.approved === true && !pending);
                const isRejected = ap === 'rejected' || (!ap && r.approved === false && !pending);
                const iconName = pending ? 'clock' : isApproved ? 'check-circle' : isRejected ? 'x-circle' : 'eye';
                const iconColor = pending ? '#6B7280' : isApproved ? '#10B981' : isRejected ? '#EF4444' : '#374151';
                return <Icon name={iconName} size={16} color={iconColor} style={{ marginRight: 8 }} />;
              })()}
              <Text style={{ fontWeight: '700', color: '#111827' }}>{r.type || r.baseType || 'Issue'}</Text>
            </View>
            <Text style={{ color: '#6B7280' }}>{r.createdAt?.toDate ? r.createdAt.toDate().toLocaleString() : ''}</Text>
          </View>
          {r.description ? <Text style={{ color: '#111827', marginTop: 6 }}>{r.description}</Text> : null}
          {/* Review state row */}
          {(() => {
            const ap = (r.approvalStatus || '').toLowerCase();
            const st = (r.status || '').toLowerCase();
            // Review chip (To be reviewed / Reviewed)
            const toReview = st === '' || st === 'to review' || st === 'to be reviewed' || st === 'pending';
            const reviewLabel = toReview ? 'To be reviewed' : 'Reviewed';
            // Reverse colors: Reviewed = blue, To be reviewed = gray
            const reviewColor = toReview ? '#6B7280' : '#1E3A8A';
            const reviewBg = toReview ? '#F3F4F6' : '#DBEAFE';
            const reviewIcon = toReview ? 'clipboard' : 'eye';
            return (
              <View>
                {/* Row 1: Review chip only */}
                <View style={{ flexDirection: 'row', marginTop: 8, alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: reviewBg, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 999 }}>
                    <Icon name={reviewIcon} size={14} color={reviewColor} style={{ marginRight: 6 }} />
                    <Text style={{ color: reviewColor, fontWeight: '800' }}>{reviewLabel}</Text>
                  </View>
                </View>
                {/* Row 2: Approval chip + Respond/Delete */}
                {(() => {
                  const hasDecision = ap === 'approved' || ap === 'rejected' || typeof r.approved === 'boolean';
                  const isApproved = ap === 'approved' || (typeof r.approved === 'boolean' && r.approved === true);
                  const isRejected = ap === 'rejected' || (typeof r.approved === 'boolean' && r.approved === false);
                  const pending = !hasDecision;
                  const label = pending ? 'Pending' : (isApproved ? 'Approved' : 'Rejected');
                  const color = pending ? '#6B7280' : (isApproved ? '#065F46' : '#991B1B');
                  const bg = pending ? '#F3F4F6' : (isApproved ? '#ECFDF5' : '#FEE2E2');
                  return (
                    <View style={{ flexDirection: 'row', marginTop: 8, alignItems: 'center' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: bg, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 999, marginRight: 12 }}>
                        <Icon name={pending ? 'clock' : isApproved ? 'check-circle' : 'x-circle'} size={14} color={color} style={{ marginRight: 6 }} />
                        <Text style={{ color, fontWeight: '800' }}>{label}</Text>
                      </View>
                      <TouchableOpacity onPress={() => onOpen(r)} style={{ marginRight: 12, flexDirection: 'row', alignItems: 'center' }}>
                        <Icon name="message-circle" size={14} color="#1E3A8A" style={{ marginRight: 6 }} />
                        <Text style={{ color: '#1E3A8A', fontWeight: '700' }}>Respond</Text>
                      </TouchableOpacity>
                      <View style={{ flex: 1 }} />
                      <TouchableOpacity onPress={() => onDelete(r.id)} accessibilityLabel="Delete report">
                        <Icon name="trash-2" size={16} color="#991B1B" />
                      </TouchableOpacity>
                    </View>
                  );
                })()}
              </View>
            );
          })()}
        </TouchableOpacity>
      )}
      ListEmptyComponent={!loading ? (
        <View style={{ alignItems: 'center', paddingVertical: 24 }}>
          <Text style={{ fontSize: 32, color: '#D1D5DB' }}>📄</Text>
          <Text style={{ color: '#6B7280', marginTop: 6 }}>No reports found.</Text>
        </View>
      ) : null}
      ListFooterComponent={loadingMore ? (
        <View style={{ paddingVertical: 12 }}>
          <ActivityIndicator />
        </View>
      ) : null}
    />
  );
}
